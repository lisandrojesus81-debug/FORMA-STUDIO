"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Section = { id: string; type: "hero" | "text" | "features" | "contact"; title: string; body: string; enabled: boolean };
type Config = { version: number; theme: { background: string; foreground: string; accent: string; font: string }; sections: Section[] };
type Project = { id: string; title: string; description: string; category: string; builder_config?: Config };
const defaults: Config = { version: 1, theme: { background: "#F3F0E9", foreground: "#20211D", accent: "#B88A65", font: "Inter" }, sections: [
 { id: "hero", type: "hero", title: "Make your next move.", body: "A clear introduction to your brand, your work and what makes it different.", enabled: true },
 { id: "features", type: "features", title: "What we do", body: "A considered selection of services, features or key benefits.", enabled: true },
 { id: "contact", type: "contact", title: "Let's build something.", body: "Give visitors a clear next step.", enabled: true }
] };
const library: { type: Section["type"]; label: string; hint: string }[] = [
 { type: "hero", label: "Hero section", hint: "Headline and introduction" }, { type: "text", label: "Text section", hint: "A flexible content block" }, { type: "features", label: "Feature grid", hint: "Services or benefits" }, { type: "contact", label: "Contact section", hint: "A clear call to action" }
];

export default function VisualBuilder() {
 const params = useParams<{ id: string }>(); const router = useRouter(); const id = params.id;
 const [project,setProject]=useState<Project|null>(null); const [config,setConfig]=useState<Config>(defaults); const [selected,setSelected]=useState("hero");
 const [device,setDevice]=useState<"desktop"|"tablet"|"mobile">("desktop"); const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false); const [savedAt,setSavedAt]=useState(""); const [error,setError]=useState("");
 const [history,setHistory]=useState<Config[]>([]); const [future,setFuture]=useState<Config[]>([]); const [dragging,setDragging]=useState<string|null>(null);
 useEffect(()=>{ let live=true; fetch(`/api/workspace/projects?id=${encodeURIComponent(id)}`).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load project.");if(live){setProject(d);setConfig(d.builder_config?.sections?.length?d.builder_config:defaults);}}).catch(e=>live&&setError(e.message)).finally(()=>live&&setLoading(false));return()=>{live=false};},[id]);
 const current=config.sections.find(s=>s.id===selected) || config.sections[0];
 const change=(next:Config)=>{setHistory(h=>[...h.slice(-29),config]);setFuture([]);setConfig(next);};
 const updateSection=(patch:Partial<Section>)=>{if(!current)return;change({...config,sections:config.sections.map(s=>s.id===current.id?{...s,...patch}:s)});};
 const save=useCallback(async()=>{if(!project)return;setSaving(true);setError("");try{const r=await fetch("/api/workspace/projects",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,builder_config:config})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Save failed.");setSavedAt(new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}));}catch(e){setError(e instanceof Error?e.message:"Could not save.");}finally{setSaving(false);}},[config,id,project]);
 useEffect(()=>{if(!project)return;const t=window.setTimeout(()=>{void save();},1200);return()=>window.clearTimeout(t);},[config,project,save]);
 const add=(type:Section["type"])=>{const meta=library.find(x=>x.type===type)!;const section:Section={id:crypto.randomUUID(),type,title:meta.label,body:meta.hint,enabled:true};change({...config,sections:[...config.sections,section]});setSelected(section.id);};
 const remove=()=>{if(!current)return;const next=config.sections.filter(s=>s.id!==current.id);change({...config,sections:next});setSelected(next[0]?.id||"");};
 const undo=()=>{if(!history.length)return;setFuture(f=>[config,...f]);setConfig(history[history.length-1]);setHistory(h=>h.slice(0,-1));};
 const redo=()=>{if(!future.length)return;setHistory(h=>[...h,config]);setConfig(future[0]);setFuture(f=>f.slice(1));};
 const move=(direction:number)=>{if(!current)return;const i=config.sections.findIndex(s=>s.id===current.id),j=i+direction;if(j<0||j>=config.sections.length)return;const arr=[...config.sections];[arr[i],arr[j]]=[arr[j],arr[i]];change({...config,sections:arr});};
 const reorder=(from:string,to:string)=>{if(from===to)return;const arr=[...config.sections];const a=arr.findIndex(s=>s.id===from),b=arr.findIndex(s=>s.id===to);if(a<0||b<0)return;const [item]=arr.splice(a,1);arr.splice(b,0,item);change({...config,sections:arr});};
 if(loading)return <main className="forma-visual-builder"><p>Opening your project…</p></main>;
 if(!project)return <main className="forma-visual-builder"><p className="forma-form-error">{error||"Project not found."}</p><button onClick={()=>router.push("/workspace")}>Back to workspace</button></main>;
 return <main className="forma-visual-builder">
  <header className="forma-vb-top"><button onClick={()=>router.push("/workspace")}>← My projects</button><div><strong>{project.title}</strong><span>{saving?"Saving…":savedAt?`Saved at ${savedAt}`:"All changes saved"}</span></div><div className="forma-vb-actions"><button disabled={!history.length} onClick={undo}>↶ Undo</button><button disabled={!future.length} onClick={redo}>↷ Redo</button><button className="forma-vb-save" onClick={()=>void save()}>{saving?"Saving…":"Save changes"}</button></div></header>
  {error&&<p className="forma-form-error forma-vb-error">{error}</p>}
  <div className="forma-vb-layout">
   <aside className="forma-vb-left"><div className="forma-vb-label">ELEMENT LIBRARY</div>{library.map(item=><button key={item.type} className="forma-vb-library-item" onClick={()=>add(item.type)}><b>＋ {item.label}</b><small>{item.hint}</small></button>)}<div className="forma-vb-label">PAGE STRUCTURE</div>{config.sections.map((s,i)=><button key={s.id} draggable onDragStart={()=>setDragging(s.id)} onDragOver={e=>e.preventDefault()} onDrop={()=>{if(dragging)reorder(dragging,s.id);setDragging(null)}} onDragEnd={()=>setDragging(null)} className={selected===s.id?"selected":""} onClick={()=>setSelected(s.id)}><span>{String(i+1).padStart(2,"0")}</span>{s.title||library.find(x=>x.type===s.type)?.label}<i>{s.enabled?"●":"○"}</i></button>)}</aside>
   <section className="forma-vb-canvas-area"><div className="forma-vb-devicebar"><span>LIVE PREVIEW</span><div>{(["desktop","tablet","mobile"] as const).map(x=><button key={x} className={device===x?"active":""} onClick={()=>setDevice(x)}>{x==="desktop"?"Desktop":x==="tablet"?"Tablet":"Mobile"}</button>)}</div></div><div className={`forma-vb-stage device-${device}`}><div className="forma-vb-preview" style={{background:config.theme.background,color:config.theme.foreground,fontFamily:config.theme.font}}>{config.sections.filter(s=>s.enabled).map(s=><article key={s.id} draggable onDragStart={()=>setDragging(s.id)} onDragOver={e=>e.preventDefault()} onDrop={()=>{if(dragging)reorder(dragging,s.id);setDragging(null)}} onDragEnd={()=>setDragging(null)} className={`forma-vb-preview-section ${s.id===selected?"is-selected":""}`} onClick={()=>setSelected(s.id)}><small>{s.type.toUpperCase()}</small><h2>{s.title}</h2><p>{s.body}</p>{s.type==="features"&&<div className="forma-vb-feature-samples"><i>01 / Strategy</i><i>02 / Design</i><i>03 / Development</i></div>}{s.type==="contact"&&<span className="forma-vb-preview-cta" style={{background:config.theme.accent}}>Start a conversation ↗</span>}</article>)}{!config.sections.some(s=>s.enabled)&&<p className="forma-vb-empty">Enable a section to preview your page.</p>}<footer>MADE WITH INTENTION · {project.title.toUpperCase()}</footer></div></div></section>
   <aside className="forma-vb-inspector"><div className="forma-vb-label">DESIGN & PROPERTIES</div><h3>Global style</h3><label>Typeface<select value={config.theme.font} onChange={e=>change({...config,theme:{...config.theme,font:e.target.value}})}>{["Inter","Arial","Georgia","Verdana","Trebuchet MS","Times New Roman"].map(f=><option key={f}>{f}</option>)}</select></label><div className="forma-vb-color-grid">{([{key:"background",label:"Background"},{key:"foreground",label:"Text"},{key:"accent",label:"Accent"}] as const).map(c=><label key={c.key}>{c.label}<input type="color" value={config.theme[c.key]} onChange={e=>change({...config,theme:{...config.theme,[c.key]:e.target.value}})}/></label>)}</div><hr/><h3>Selected element</h3>{current?<><label>Section title<input value={current.title} onChange={e=>updateSection({title:e.target.value})}/></label><label>Content<textarea rows={5} value={current.body} onChange={e=>updateSection({body:e.target.value})}/></label><label className="forma-vb-toggle"><input type="checkbox" checked={current.enabled} onChange={e=>updateSection({enabled:e.target.checked})}/> Visible on page</label><div className="forma-vb-element-actions"><button onClick={()=>move(-1)}>Move up</button><button onClick={()=>move(1)}>Move down</button><button onClick={remove}>Remove</button></div></>:<p className="forma-vb-muted">Select a section in the preview or page structure.</p>}</aside>
  </div>
 </main>;
}
