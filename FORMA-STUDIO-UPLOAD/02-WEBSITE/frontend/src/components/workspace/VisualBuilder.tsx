"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Kind = "hero" | "text" | "features" | "image" | "stats" | "testimonials" | "faq" | "pricing" | "cta" | "contact" | "footer";
type Section = { id:string; type:Kind; title:string; body:string; enabled:boolean; items:string[]; imageUrl:string; align:"left"|"center"; background:string; textColor:string; padding:number; columns:number; };
type Theme = { background:string; foreground:string; accent:string; font:string; radius:number; width:number; };
type Config = { version:number; theme:Theme; sections:Section[] };
type Project = { id:string; title:string; description:string; category:string; builder_config?:Config };
const palette = { background:"#F3F0E9", foreground:"#20211D", accent:"#B88A65" };
const make = (type:Kind, n=0):Section => {
 const data:Record<Kind,{title:string;body:string;items:string[]}> = {
  hero:{title:"Make your next move.",body:"A clear introduction to your brand, your work and what makes it different.",items:["Explore our work"]},
  text:{title:"A little about us.",body:"Tell your story with a considered block of content. Explain what you do and why it matters.",items:[]},
  features:{title:"What we do",body:"A considered selection of services, features or key benefits.",items:["Strategy|Clear direction for ambitious ideas.","Design|Distinctive visual systems and experiences.","Development|Thoughtful digital products, built to last."]},
  image:{title:"A visual point of view",body:"Use imagery to bring the story to life.",items:[]},
  stats:{title:"The details matter.",body:"A few numbers that tell a bigger story.",items:["12+|Years of experience","48|Projects delivered","06|Markets reached"]},
  testimonials:{title:"Good work, good people.",body:"What clients say about working together.",items:["“A thoughtful team and an exceptional result.”|Client testimonial","“The process felt clear from day one.”|Client testimonial"]},
  faq:{title:"Frequently asked questions",body:"Helpful answers before we get started.",items:["How does the process work?|We start with a conversation, define the direction and work through clear milestones.","What happens next?|Get in touch and tell us what you have in mind."]},
  pricing:{title:"Choose your direction",body:"Present the ways clients can work with you.",items:["Essential|A focused starting point","Signature|A complete brand experience","Bespoke|A solution shaped around you"]},
  cta:{title:"Have something in mind?",body:"Let's turn the next idea into something real.",items:["Start a project"]},
  contact:{title:"Let's build something.",body:"Give visitors a clear next step.",items:["Start a conversation"]},
  footer:{title:"Your next chapter starts here.",body:"A simple closing note, with the details people need.",items:["Instagram","Email","LinkedIn"]}
 };
 const d=data[type];
 return {id:typeof crypto!=="undefined"&&"randomUUID" in crypto?crypto.randomUUID():String(Date.now()+n),type,title:d.title,body:d.body,enabled:true,items:d.items,imageUrl:"",align:type==="hero"||type==="cta"?"center":"left",background:"",textColor:"",padding:type==="hero"?100:64,columns:type==="features"?3:2};
};
const initial = ():Config => ({version:2,theme:{...palette,font:"Arial",radius:16,width:1120},sections:[make("hero"),make("features",1),make("text",2),make("contact",3),make("footer",4)]});
const kinds:{type:Kind;label:string;hint:string;group:string}[]=[
 {type:"hero",label:"Hero / Intro",hint:"Headline, message and primary action",group:"Structure"},
 {type:"text",label:"Text & story",hint:"Editorial content and rich copy",group:"Structure"},
 {type:"features",label:"Feature grid",hint:"Services, benefits or capabilities",group:"Content"},
 {type:"image",label:"Image showcase",hint:"Large visual with supporting copy",group:"Content"},
 {type:"stats",label:"Statistics",hint:"Numbers and proof points",group:"Content"},
 {type:"testimonials",label:"Testimonials",hint:"Client quotes and social proof",group:"Content"},
 {type:"faq",label:"FAQ",hint:"Expandable question and answer content",group:"Content"},
 {type:"pricing",label:"Pricing cards",hint:"Packages and service tiers",group:"Content"},
 {type:"cta",label:"Call to action",hint:"Focused conversion section",group:"Conversion"},
 {type:"contact",label:"Contact",hint:"Contact invitation and next step",group:"Conversion"},
 {type:"footer",label:"Footer",hint:"Closing links and information",group:"Structure"}
];
const templates:{name:string;category:string;description:string;types:Kind[];theme:Theme}[]=[
 {name:"Studio / Agency",category:"Creative",description:"Editorial layout for a creative studio or agency.",types:["hero","features","image","stats","testimonials","cta","footer"],theme:{...palette,background:"#171815",foreground:"#E9E3D8",accent:"#B88A65",font:"Arial",radius:18,width:1120}},
 {name:"Minimal Portfolio",category:"Portfolio",description:"A restrained canvas for selected work and personal identity.",types:["hero","image","text","stats","contact","footer"],theme:{...palette,background:"#F3F0E9",foreground:"#20211D",accent:"#85877D",font:"Georgia",radius:8,width:1040}},
 {name:"Business Website",category:"Business",description:"Clear services, credibility and a direct enquiry path.",types:["hero","text","features","testimonials","faq","contact","footer"],theme:{...palette,background:"#F7F5F0",foreground:"#24251F",accent:"#9A765A",font:"Arial",radius:14,width:1120}},
 {name:"Product / SaaS",category:"Digital",description:"Product-led landing page with features and pricing.",types:["hero","stats","features","image","pricing","faq","cta","footer"],theme:{...palette,background:"#171916",foreground:"#F0EDE6",accent:"#A7A98C",font:"Verdana",radius:20,width:1160}},
 {name:"Hospitality",category:"Lifestyle",description:"Atmospheric storytelling for a place or experience.",types:["hero","image","text","features","testimonials","contact","footer"],theme:{...palette,background:"#211E19",foreground:"#EEE5D8",accent:"#C5A47D",font:"Georgia",radius:12,width:1080}},
 {name:"Personal Brand",category:"Portfolio",description:"A personal introduction with expertise and contact.",types:["hero","text","stats","image","testimonials","contact","footer"],theme:{...palette,background:"#EAE7DF",foreground:"#24241F",accent:"#98775B",font:"Arial",radius:10,width:1040}}
];
function safeConfig(value?:Config):Config {
 const base=initial(); if(!value||!Array.isArray(value.sections))return base;
 return {version:2,theme:{...base.theme,...value.theme},sections:value.sections.map((s,i)=>({...make((kinds.some(k=>k.type===s.type)?s.type:"text") as Kind,i),...s,items:Array.isArray(s.items)?s.items:[],align:s.align==="center"?"center":"left"}))};
}

export default function VisualBuilder(){
 const params=useParams<{id:string}>(); const router=useRouter(); const id=params.id;
 const [project,setProject]=useState<Project|null>(null); const [config,setConfig]=useState<Config>(initial);
 const [selected,setSelected]=useState(""); const [device,setDevice]=useState<"desktop"|"tablet"|"mobile">("desktop");
 const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false); const [dirty,setDirty]=useState(false);
 const [savedAt,setSavedAt]=useState(""); const [error,setError]=useState(""); const [history,setHistory]=useState<Config[]>([]); const [future,setFuture]=useState<Config[]>([]);
 const [dragging,setDragging]=useState<string|null>(null); const [tab,setTab]=useState<"elements"|"layers"|"templates">("elements");
 const [mobilePanel,setMobilePanel]=useState<"library"|"inspector">("library");
 const current=config.sections.find(s=>s.id===selected)||config.sections[0];
 const change=(next:Config)=>{setHistory(h=>[...h.slice(-39),config]);setFuture([]);setConfig(next);setDirty(true);};
 const patchSection=(patch:Partial<Section>)=>{if(current)change({...config,sections:config.sections.map(s=>s.id===current.id?{...s,...patch}:s)});};
 useEffect(()=>{let live=true;fetch(`/api/workspace/projects?id=${encodeURIComponent(id)}`).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load project.");if(live){setProject(d);const c=safeConfig(d.builder_config);setConfig(c);setSelected(c.sections[0]?.id||"");setDirty(false);}}).catch(e=>live&&setError(e.message)).finally(()=>live&&setLoading(false));return()=>{live=false};},[id]);
 const save=useCallback(async()=>{if(!project||!dirty)return;setSaving(true);setError("");try{const r=await fetch("/api/workspace/projects",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,builder_config:config})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Save failed.");setSavedAt(new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}));setDirty(false);}catch(e){setError(e instanceof Error?e.message:"Could not save.");}finally{setSaving(false);}},[config,dirty,id,project]);
 useEffect(()=>{if(!project||!dirty)return;const t=window.setTimeout(()=>void save(),1400);return()=>window.clearTimeout(t);},[config,dirty,project,save]);
 const add=(type:Kind)=>{const s=make(type,config.sections.length);change({...config,sections:[...config.sections,s]});setSelected(s.id);setTab("layers");};
 const remove=()=>{if(!current)return;const a=config.sections.filter(s=>s.id!==current.id);change({...config,sections:a});setSelected(a[0]?.id||"");};
 const move=(d:number)=>{if(!current)return;const i=config.sections.findIndex(s=>s.id===current.id),j=i+d;if(j<0||j>=config.sections.length)return;const a=[...config.sections];[a[i],a[j]]=[a[j],a[i]];change({...config,sections:a});};
 const reorder=(from:string,to:string)=>{if(from===to)return;const a=[...config.sections],i=a.findIndex(s=>s.id===from),j=a.findIndex(s=>s.id===to);if(i<0||j<0)return;const [v]=a.splice(i,1);a.splice(j,0,v);change({...config,sections:a});};
 const undo=()=>{if(!history.length)return;setFuture(f=>[config,...f]);setConfig(history[history.length-1]);setHistory(h=>h.slice(0,-1));setDirty(true);};
 const redo=()=>{if(!future.length)return;setHistory(h=>[...h,config]);setConfig(future[0]);setFuture(f=>f.slice(1));setDirty(true);};
 const applyTemplate=(t:typeof templates[number])=>{const next={version:2,theme:t.theme,sections:t.types.map((k,i)=>make(k,i))};change(next);setSelected(next.sections[0].id);setTab("layers");};
 const itemLines=current?.items.join("\n")||"";
 const updateItems=(value:string)=>patchSection({items:value.split("\n").slice(0,12)});
 const preview=useMemo(()=>config.sections.filter(s=>s.enabled),[config.sections]);
 if(loading)return <main className="forma-visual-builder"><p className="forma-vb-loading">Opening your project…</p></main>;
 if(!project)return <main className="forma-visual-builder"><p className="forma-form-error">{error||"Project not found."}</p><button onClick={()=>router.push("/workspace")}>Back to workspace</button></main>;
 return <main className="forma-visual-builder" style={{"--vb-accent":config.theme.accent} as React.CSSProperties}>
  <header className="forma-vb-top"><button onClick={()=>router.push("/workspace")}>← Projects</button><div className="forma-vb-project-name"><strong>{project.title}</strong><span>{saving?"Saving…":dirty?"Unsaved changes":savedAt?`Saved at ${savedAt}`:"All changes saved"}</span></div><div className="forma-vb-actions"><button disabled={!history.length} onClick={undo} title="Undo">↶</button><button disabled={!future.length} onClick={redo} title="Redo">↷</button><button onClick={()=>setTab(tab==="templates"?"elements":"templates")}>Templates</button><button className="forma-vb-save" onClick={()=>void save()} disabled={saving||!dirty}>{saving?"Saving…":"Save"}</button></div></header>
  {error&&<p className="forma-form-error forma-vb-error">{error}</p>}
  <div className="forma-vb-layout">
   <aside className="forma-vb-left">
    <nav className="forma-vb-tabs"><button className={tab==="elements"?"active":""} onClick={()=>setTab("elements")}>Add elements</button><button className={tab==="layers"?"active":""} onClick={()=>setTab("layers")}>Page layers</button><button className={tab==="templates"?"active":""} onClick={()=>setTab("templates")}>Templates</button></nav>
    {tab==="elements"&&<><p className="forma-vb-label">COMPONENT LIBRARY</p>{(["Structure","Content","Conversion"] as const).map(group=><div className="forma-vb-library-group" key={group}><small>{group}</small>{kinds.filter(k=>k.group===group).map(k=><button className="forma-vb-library-item" key={k.type} onClick={()=>add(k.type)}><b><span>＋</span>{k.label}</b><small>{k.hint}</small></button>)}</div>)}</>}
    {tab==="layers"&&<><p className="forma-vb-label">PAGE STRUCTURE · {config.sections.length}</p>{config.sections.map((s,i)=><button key={s.id} draggable onDragStart={()=>setDragging(s.id)} onDragOver={e=>e.preventDefault()} onDrop={()=>{if(dragging)reorder(dragging,s.id);setDragging(null)}} onDragEnd={()=>setDragging(null)} className={selected===s.id?"selected":""} onClick={()=>{setSelected(s.id);setMobilePanel("inspector")}}><span>{String(i+1).padStart(2,"0")}</span>{s.title||s.type}<i>{s.enabled?"●":"○"}</i></button>)}</>}
    {tab==="templates"&&<><p className="forma-vb-label">STARTING POINTS</p><p className="forma-vb-muted">Choose a visual direction. Applying a template replaces the current page structure.</p>{templates.map(t=><article className="forma-vb-template" key={t.name}><div className="forma-vb-template-art" style={{background:t.theme.background,color:t.theme.foreground,borderColor:t.theme.accent}}><small>{t.category}</small><strong>{t.name}</strong><i style={{background:t.theme.accent}}/><span>{t.types.length} sections</span></div><h4>{t.name}</h4><p>{t.description}</p><button onClick={()=>{if(window.confirm("Apply this template? Your current page layout will be replaced."))applyTemplate(t)}}>Use template ↗</button></article>)}</>}
   </aside>
   <section className="forma-vb-canvas-area"><div className="forma-vb-devicebar"><span>LIVE CANVAS <i>●</i></span><div>{(["desktop","tablet","mobile"] as const).map(x=><button key={x} className={device===x?"active":""} onClick={()=>setDevice(x)}>{x==="desktop"?"Desktop":x==="tablet"?"Tablet":"Mobile"}</button>)}</div></div>
    <div className={`forma-vb-stage device-${device}`}><div className="forma-vb-preview" style={{background:config.theme.background,color:config.theme.foreground,fontFamily:config.theme.font,borderRadius:config.theme.radius}}>
     {preview.map(s=><article key={s.id} draggable onDragStart={()=>setDragging(s.id)} onDragOver={e=>e.preventDefault()} onDrop={()=>{if(dragging)reorder(dragging,s.id);setDragging(null)}} onDragEnd={()=>setDragging(null)} className={`forma-vb-preview-section vb-${s.type} ${s.id===selected?"is-selected":""} align-${s.align}`} style={{paddingBlock:s.padding,background:s.background||"transparent",color:s.textColor||"inherit",maxWidth:"100%"}} onClick={()=>{setSelected(s.id);setMobilePanel("inspector")}}>
      <div className="forma-vb-section-inner" style={{maxWidth:config.theme.width}}><small className="forma-vb-kicker">{s.type.toUpperCase()} <span>✦</span></small><h2>{s.title}</h2><p>{s.body}</p>
       {s.type==="hero"&&<button className="forma-vb-preview-cta" style={{background:config.theme.accent}}>Explore more ↗</button>}
       {s.type==="features"&&<div className="forma-vb-content-grid" style={{gridTemplateColumns:`repeat(${s.columns},minmax(0,1fr))`}}>{s.items.map((v,i)=>{const [a,b]=v.split("|");return <div key={i}><b>{String(i+1).padStart(2,"0")} / {a}</b><span>{b||"Add a short description."}</span></div>})}</div>}
       {s.type==="image"&&(s.imageUrl?<img className="forma-vb-image" src={s.imageUrl} alt={s.title}/>:<div className="forma-vb-image-placeholder">IMAGE PREVIEW · Add an image URL in the inspector</div>)}
       {s.type==="stats"&&<div className="forma-vb-content-grid">{s.items.map((v,i)=>{const [a,b]=v.split("|");return <div key={i}><strong className="forma-vb-stat">{a}</strong><span>{b}</span></div>})}</div>}
       {s.type==="testimonials"&&<div className="forma-vb-content-grid">{s.items.map((v,i)=>{const [a,b]=v.split("|");return <blockquote key={i}>{a}<small>{b}</small></blockquote>})}</div>}
       {s.type==="faq"&&<div className="forma-vb-faq">{s.items.map((v,i)=>{const [a,b]=v.split("|");return <details key={i}><summary>{a}</summary><p>{b}</p></details>})}</div>}
       {s.type==="pricing"&&<div className="forma-vb-content-grid">{s.items.map((v,i)=>{const [a,b]=v.split("|");return <div key={i}><b>{a}</b><span>{b}</span></div>})}</div>}
       {(s.type==="cta"||s.type==="contact")&&<button className="forma-vb-preview-cta" style={{background:config.theme.accent}}>{s.items[0]||"Get in touch"} ↗</button>}
       {s.type==="footer"&&<div className="forma-vb-footer-links">{s.items.map((v,i)=><span key={i}>{v}</span>)}</div>}
      </div></article>)}{!preview.length&&<div className="forma-vb-empty">Your page is empty. Add a section from the library.</div>}<footer>MADE WITH INTENTION · {project.title.toUpperCase()}</footer>
    </div></div><p className="forma-vb-canvas-hint">Select any section on the canvas to edit its content and appearance. Drag sections to change their order.</p>
   </section>
   <aside className="forma-vb-inspector"><div className="forma-vb-label">DESIGN INSPECTOR</div><h3>Site-wide design</h3><div className="forma-vb-inspector-grid"><label>Typeface<select value={config.theme.font} onChange={e=>change({...config,theme:{...config.theme,font:e.target.value}})}>{["Arial","Inter","Georgia","Verdana","Trebuchet MS","Times New Roman","Courier New"].map(f=><option key={f}>{f}</option>)}</select></label><label>Content width <output>{config.theme.width}px</output><input type="range" min="760" max="1320" step="20" value={config.theme.width} onChange={e=>change({...config,theme:{...config.theme,width:Number(e.target.value)}})}/></label><label>Corner radius <output>{config.theme.radius}px</output><input type="range" min="0" max="32" value={config.theme.radius} onChange={e=>change({...config,theme:{...config.theme,radius:Number(e.target.value)}})}/></label></div><div className="forma-vb-color-grid">{([{key:"background",label:"Page background"},{key:"foreground",label:"Text colour"},{key:"accent",label:"Accent colour"}] as const).map(c=><label key={c.key}>{c.label}<input type="color" value={config.theme[c.key]} onChange={e=>change({...config,theme:{...config.theme,[c.key]:e.target.value}})}/></label>)}</div><hr/><div className="forma-vb-inspector-heading"><h3>Selected section</h3>{current&&<span>{current.type}</span>}</div>
    {current?<><label>Section title<input value={current.title} onChange={e=>patchSection({title:e.target.value})}/></label><label>Supporting text<textarea rows={4} value={current.body} onChange={e=>patchSection({body:e.target.value})}/></label><div className="forma-vb-inspector-grid"><label>Text alignment<select value={current.align} onChange={e=>patchSection({align:e.target.value as Section["align"]})}><option value="left">Left</option><option value="center">Center</option></select></label><label>Vertical spacing <output>{current.padding}px</output><input type="range" min="20" max="150" step="4" value={current.padding} onChange={e=>patchSection({padding:Number(e.target.value)})}/></label></div><div className="forma-vb-color-grid"><label>Section background<input type="color" value={current.background||config.theme.background} onChange={e=>patchSection({background:e.target.value})}/></label><label>Section text<input type="color" value={current.textColor||config.theme.foreground} onChange={e=>patchSection({textColor:e.target.value})}/></label></div>
     {(current.type==="features"||current.type==="stats"||current.type==="testimonials"||current.type==="faq"||current.type==="pricing"||current.type==="footer"||current.type==="cta"||current.type==="contact")&&<label>{current.type==="faq"?"Questions and answers":current.type==="testimonials"?"Quotes and attribution":"Items (one per line; separate title and description with |)"}<textarea rows={7} value={itemLines} onChange={e=>updateItems(e.target.value)} placeholder={"Title|Description\nAnother title|Another description"}/><small className="forma-vb-help">Each line becomes an item in the live preview. Use | to separate title and description.</small></label>}
     {current.type==="features"&&<label>Grid columns<select value={current.columns} onChange={e=>patchSection({columns:Number(e.target.value)})}><option value={2}>2 columns</option><option value={3}>3 columns</option><option value={4}>4 columns</option></select></label>}
     {current.type==="image"&&<label>Image URL<input type="url" value={current.imageUrl} onChange={e=>patchSection({imageUrl:e.target.value})} placeholder="https://…"/><small className="forma-vb-help">Use a public image URL.</small></label>}
     <label className="forma-vb-toggle"><input type="checkbox" checked={current.enabled} onChange={e=>patchSection({enabled:e.target.checked})}/> Visible on page</label><div className="forma-vb-element-actions"><button onClick={()=>move(-1)}>↑ Move up</button><button onClick={()=>move(1)}>↓ Move down</button><button onClick={()=>change({...config,sections:config.sections.map(s=>s.id===current.id?{...s,id:typeof crypto!=="undefined"&&"randomUUID" in crypto?crypto.randomUUID():String(Date.now()),title:s.title+" copy"}:s)})}>Duplicate</button><button onClick={remove}>Remove</button></div></>:<p className="forma-vb-muted">Select a section on the canvas or in Page layers to inspect its settings.</p>}
   </aside>
  </div>
 </main>;
}
