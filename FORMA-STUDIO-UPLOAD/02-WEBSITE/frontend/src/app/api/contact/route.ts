import {NextRequest,NextResponse} from "next/server";
type Brief={name?:unknown;email?:unknown;service?:unknown;message?:unknown;website?:unknown};
const attempts=new Map<string,{count:number;reset:number}>();
const allowedServices=["Web design & development","Graphic design & branding","Video editing & content","Digital growth strategy"];
function limited(ip:string){const now=Date.now();const item=attempts.get(ip);if(!item||item.reset<now){attempts.set(ip,{count:1,reset:now+10*60*1000});return false}item.count++;return item.count>5}
function text(v:unknown,max:number){return typeof v==="string"?v.trim().slice(0,max):""}
export async function GET(){return NextResponse.json({status:"ok",service:"forma-contact-api",databaseConfigured:Boolean(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY),emailConfigured:Boolean(process.env.RESEND_API_KEY&&process.env.CONTACT_TO&&process.env.CONTACT_FROM)})}
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin");const host=req.headers.get("host");if(origin&&host){try{if(new URL(origin).host!==host)return NextResponse.json({error:"Invalid request origin."},{status:403})}catch{return NextResponse.json({error:"Invalid request origin."},{status:403})}}
 const ip=(req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();if(limited(ip))return NextResponse.json({error:"Too many submissions. Please wait a little before trying again."},{status:429});
 const length=Number(req.headers.get("content-length")||0);if(length>20000)return NextResponse.json({error:"The message is too large."},{status:413});
 const body=await req.json().catch(()=>null) as Brief|null;if(!body)return NextResponse.json({error:"Invalid request body."},{status:400});
 if(text(body.website,200))return NextResponse.json({ok:true},{status:202});
 const name=text(body.name,100),email=text(body.email,254),service=text(body.service,120),message=text(body.message,5000);
 if(name.length<2||!/^\S+@\S+\.\S+$/.test(email)||!allowedServices.includes(service)||message.length<20)return NextResponse.json({error:"Please check the form fields and try again."},{status:400});
 const supabaseUrl=process.env.SUPABASE_URL?.replace(/\/$/,"");const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!supabaseUrl||!serviceKey)return NextResponse.json({error:"Contact storage is not configured yet."},{status:503});
 let submissionId:string;
 try{
  const saved=await fetch(`${supabaseUrl}/rest/v1/contact_submissions`,{method:"POST",headers:{apikey:serviceKey,Authorization:`Bearer ${serviceKey}`,"Content-Type":"application/json",Prefer:"return=representation"},body:JSON.stringify({name,email,service,message,status:"received"}),cache:"no-store"});
  if(!saved.ok){const detail=await saved.text();console.error("Contact database insert failed",saved.status,detail.slice(0,500));return NextResponse.json({error:"We couldn't save your brief right now. Please try again later."},{status:503})}
  const rows=await saved.json() as {id:string}[];submissionId=rows[0]?.id;if(!submissionId)throw new Error("Database did not return a submission ID");
 }catch(error){console.error("Contact persistence error",error);return NextResponse.json({error:"We couldn't save your brief right now. Please try again later."},{status:503})}
 let emailSent=false;const key=process.env.RESEND_API_KEY,to=process.env.CONTACT_TO,from=process.env.CONTACT_FROM;
 if(key&&to&&from){try{const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from,to,reply_to:email,subject:`FORMA project enquiry — ${service}`,text:`New FORMA project enquiry\n\nReference: ${submissionId}\nName: ${name}\nEmail: ${email}\nService: ${service}\n\nProject description:\n${message}`}),cache:"no-store"});emailSent=sent.ok;if(!sent.ok)console.error("Resend notification failed",sent.status,(await sent.text()).slice(0,500))}catch(error){console.error("Resend request failed",error)}}
 try{await fetch(`${supabaseUrl}/rest/v1/contact_submissions?id=eq.${encodeURIComponent(submissionId)}`,{method:"PATCH",headers:{apikey:serviceKey,Authorization:`Bearer ${serviceKey}`,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({status:emailSent?"notified":"saved_notification_pending"}),cache:"no-store"})}catch(error){console.error("Could not update notification status",error)}
 return NextResponse.json({ok:true,reference:submissionId,notification:emailSent?"sent":"pending"},{status:202});
}
