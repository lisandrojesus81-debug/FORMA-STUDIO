"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { projects } from "@/lib/data";
export default function Work(){
 const [filter,setFilter]=useState("All"),[loading,setLoading]=useState(true),[picked,setPicked]=useState<string[]>([]);
 const router=useRouter();
 useEffect(()=>{const t=setTimeout(()=>setLoading(false),550);return()=>clearTimeout(t)},[filter]);
 const list=projects.filter(p=>filter==="All"||p.type===filter);
 return <section id="work" className="wrap"><h2>Concepts and experiments</h2>
  <p className="muted">These are studio concepts, not client work. Select the ones close to what you want.</p>
  <div className="chips">{["All","Web","Identity","Video"].map(f=><button key={f} aria-pressed={f===filter} onClick={()=>{if(f!==filter){setFilter(f);setLoading(true)}}}>{f}</button>)}</div>
  <div className="grid two" aria-busy={loading}>{list.map(p=>loading?<div key={p.name} className="skeleton"/>:
   <motion.button layout key={p.name} className="project" aria-pressed={picked.includes(p.name)} whileHover={{y:-6}} whileTap={{scale:.98}}
    onClick={()=>setPicked(s=>s.includes(p.name)?s.filter(n=>n!==p.name):[...s,p.name])}>
    <span className="art" style={{background:p.art}}/><b>{p.name} {picked.includes(p.name)&&"✓"}</b><span className="muted">{p.text}</span></motion.button>)}</div>
  <AnimatePresence>{picked.length>0&&<motion.div className="tray" initial={{y:90,opacity:0}} animate={{y:0,opacity:1}} exit={{y:90,opacity:0}}>
   <span className="stack">{picked.map((n,i)=><motion.i layout key={n} initial={{y:-60,scale:2}} animate={{y:0,scale:1,rotate:(i-1.5)*8}} style={{background:projects.find(p=>p.name===n)!.art}}/>)}</span>
   <span>{picked.length} selected</span><button className="btn" onClick={()=>router.push("/contact?like="+picked.join(", "))}>Use in my brief</button></motion.div>}</AnimatePresence>
 </section>;
}
