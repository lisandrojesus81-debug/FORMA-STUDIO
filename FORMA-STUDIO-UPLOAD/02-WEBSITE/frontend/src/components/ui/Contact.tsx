"use client";
import { useEffect, useRef, useState } from "react";
import { services } from "@/lib/data";
const ok={name:(v:string)=>v.trim().length>1,email:(v:string)=>/^\S+@\S+\.\S+$/.test(v),message:(v:string)=>v.trim().length>=20};
export default function Contact(){
 const [f,setF]=useState({name:"",email:"",service:services[0][0],message:"",website:""});
 const [status,setStatus]=useState<"idle"|"holding"|"sending"|"sent"|"error">("idle");
 const timer=useRef<number|undefined>(undefined);
 useEffect(()=>{const l=new URLSearchParams(location.search).get("like");if(l)setF(s=>({...s,message:`I like these concepts: ${l}. `}));return()=>clearTimeout(timer.current)},[]);
 const valid=ok.name(f.name)&&ok.email(f.email)&&ok.message(f.message);
 const busy=status==="sending"||status==="sent";
 async function send(){setStatus("sending");try{const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(f)});setStatus(r.ok?"sent":"error")}catch{setStatus("error")}}
 const start=()=>{if(!valid||busy||status==="holding")return;setStatus("holding");timer.current=window.setTimeout(send,1200)};
 const stop=()=>{if(status==="holding"){clearTimeout(timer.current);setStatus("idle")}};
 const field=(k:keyof typeof ok,label:string,hint:string)=>{const Tag=k==="message"?"textarea":"input";const good=ok[k](f[k]);
  return <label>{label} {good&&<span className="good">✓</span>}<Tag value={f[k]} disabled={busy} type={k==="email"?"email":undefined} rows={5} aria-invalid={!!f[k]&&!good} onChange={e=>{setF({...f,[k]:e.target.value});setStatus("idle")}}/><small className="muted">{f[k]&&!good?hint:" "}</small></label>};
 if(status==="sent")return <div className="card" role="status"><h3>✓ Brief sent</h3><p>We received your message.</p></div>;
 return <div className="form">
  <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position:"absolute",left:-9999}} value={f.website} onChange={e=>setF({...f,website:e.target.value})}/>
  {field("name","Name","Add at least 2 characters.")}{field("email","Email","Use a format like you@company.com.")}
  <label>Service of interest<select value={f.service} onChange={e=>setF({...f,service:e.target.value})}>{services.map(s=><option key={s[0]}>{s[0]}</option>)}</select></label>
  {field("message","Project description","Tell us a bit more (20 characters minimum).")}
  <button className={"btn hold "+status} disabled={!valid||busy} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop}
   onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();start()}}} onKeyUp={stop} onContextMenu={e=>e.preventDefault()}>{status==="sending"?"Sending…":"Hold to send"}</button>
  <button type="button" className="link" disabled={!valid||busy} onClick={send}>Send without holding</button>
  {status==="error"&&<p role="alert">Your message was not sent. Your text is still here; try again later.</p>}
 </div>;
}
