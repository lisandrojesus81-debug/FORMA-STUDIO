"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Project = { slug:string; title:string; description:string; category:string; technologies:string[]; project_date?:string|null; client_name?:string|null; cover_path?:string|null; external_url?:string|null; images:{id:string;path:string;alt:string;position:number}[] };
const imageFor = (path?:string|null) => !path ? "" : path.startsWith("http") ? path : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portfolio/${path.replace(/^\/+/, "")}`;

export default function PortfolioProjectPage() {
  const { slug } = useParams<{slug:string}>();
  const [project,setProject] = useState<Project|null>(null);
  const [error,setError] = useState("");
  useEffect(()=>{ if(!slug)return; fetch(`/api/portfolio/${encodeURIComponent(slug)}`).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setProject(d)}).catch(e=>setError(e instanceof Error?e.message:"Project unavailable.")); },[slug]);
  return <main className="fp-detail"><header><Link href="/" className="logo">FORMA<span>.</span></Link><Link href="/portfolio">← All projects</Link></header>
    {!project ? <p className="status">{error || "Loading project…"}</p> : <><p className="kicker">{project.category} / SELECTED WORK</p><h1>{project.title}</h1><p className="intro">{project.description}</p>
      {project.cover_path && <img className="cover" src={imageFor(project.cover_path)} alt={project.title}/>}
      {project.images?.map(image=><img className="gallery-image" key={image.id} src={imageFor(image.path)} alt={image.alt || project.title}/>)}
      <div className="details"><div><span>CLIENT</span><p>{project.client_name || "FORMA Studio"}</p></div><div><span>DISCIPLINE</span><p>{project.category}</p></div><div><span>TOOLS & TECHNOLOGY</span><p>{project.technologies?.join(" · ") || "—"}</p></div></div>
      {project.external_url && <a className="visit" href={project.external_url} target="_blank" rel="noreferrer">Visit live project ↗</a>}
    </>}
    <style jsx>{`
      .fp-detail{min-height:100vh;background:#111211;color:#D8D2C7;padding:0 clamp(20px,8vw,120px) 80px;font-family:Arial,sans-serif}header{height:82px;border-bottom:1px solid #ffffff20;display:flex;align-items:center;justify-content:space-between}header a{color:#D8D2C7;text-decoration:none;font-size:11px}.logo{font-size:25px;font-weight:700;letter-spacing:-.09em}.logo span{color:#B88A65}.kicker{margin-top:100px;color:#B88A65;font-size:9px;letter-spacing:.18em}h1{font-size:clamp(55px,10vw,120px);letter-spacing:-.085em;line-height:.9;font-weight:500;margin:25px 0;max-width:1000px}.intro{font-size:clamp(15px,2vw,20px);line-height:1.6;color:#A9A397;max-width:650px;margin-bottom:60px}.cover,.gallery-image{display:block;width:100%;max-height:760px;object-fit:cover;margin:24px 0;background:#1B1D19}.details{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;border-top:1px solid #ffffff25;margin-top:65px;padding-top:22px}.details span{font-size:9px;letter-spacing:.14em;color:#B88A65}.details p{font-size:13px;color:#D8D2C7;line-height:1.6}.visit{display:inline-block;margin-top:30px;color:#111211;background:#B88A65;padding:14px 20px;border-radius:99px;text-decoration:none;font-size:11px}.status{padding:120px 0;color:#A9A397}@media(max-width:650px){.details{grid-template-columns:1fr}.kicker{margin-top:70px}}
    `}</style>
  </main>;
}
