"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Project = { id: string; slug: string; title: string; description: string; category: string; technologies: string[]; project_date?: string | null; client_name?: string | null; cover_path?: string | null; external_url?: string | null };
const imageFor = (path?: string | null) => !path ? "" : path.startsWith("http") ? path : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portfolio/${path.replace(/^\/+/, "")}`;

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/portfolio").then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error); setProjects(data); })
      .catch(e => setError(e instanceof Error ? e.message : "Something went wrong.")).finally(() => setLoading(false));
  }, []);

  return <main className="forma-portfolio">
    <header className="fp-nav"><Link href="/" className="fp-logo">FORMA<span>.</span></Link><span>SELECTED WORK / 2027</span><Link href="/contact">Start a project ↗</Link></header>
    <section className="fp-hero"><p className="fp-kicker">THE FORMA ARCHIVE</p><h1>Ideas made<br/><em>tangible.</em></h1><p>A selection of digital experiences, identities and stories shaped with intention.</p></section>
    <section className="fp-work"><div className="fp-section-head"><span>01 — SELECTED PROJECTS</span><span>{projects.length.toString().padStart(2,"0")} WORKS</span></div>
      {loading ? <div className="fp-loading">Gathering selected work…</div> : error ? <p className="fp-error">{error}</p> : projects.length === 0 ? <div className="fp-empty"><h2>Our next story starts here.</h2><p>New work is being prepared for the archive.</p></div> :
      <div className="fp-grid">{projects.map((p,i) => <Link className="fp-card" href={`/portfolio/${p.slug}`} key={p.id}>
        <div className="fp-cover">{p.cover_path ? <img src={imageFor(p.cover_path)} alt="" /> : <div className={`fp-art fp-art-${i%4}`}><span>F / {String(i+1).padStart(2,"0")}</span></div>}<span className="fp-open">↗</span></div>
        <div className="fp-meta"><div><p>{p.category}</p><h2>{p.title}</h2></div><span>{p.project_date ? new Date(p.project_date).getFullYear() : "FORMA"}</span></div>
        <p className="fp-description">{p.description}</p>
      </Link>)}</div>}
    </section>
    <footer className="fp-footer"><span>FORMA STUDIO</span><span>DESIGNED TO MOVE IDEAS FORWARD.</span></footer>
    <style jsx>{`
      .forma-portfolio{min-height:100vh;background:#111211;color:#D8D2C7;padding:0 clamp(20px,6vw,90px);font-family:Arial,sans-serif}
      .fp-nav{height:82px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff18;font-size:9px;letter-spacing:.14em;color:#9D9A90}.fp-logo{font-size:25px;font-weight:700;letter-spacing:-.09em;color:#D8D2C7;text-decoration:none}.fp-logo span{color:#B88A65}.fp-nav a:last-child{color:#D8D2C7;text-decoration:none;border:1px solid #ffffff2a;border-radius:99px;padding:11px 16px}
      .fp-hero{padding:clamp(90px,14vw,180px) 0 110px;max-width:1000px}.fp-kicker,.fp-section-head{font-size:9px;letter-spacing:.19em;color:#B88A65}.fp-hero h1{font-size:clamp(65px,12vw,150px);line-height:.83;letter-spacing:-.09em;font-weight:500;margin:28px 0}.fp-hero h1 em{font-style:normal;color:#B88A65}.fp-hero>p:last-child{max-width:390px;color:#A9A397;line-height:1.7;font-size:14px;margin-top:35px}
      .fp-work{padding-bottom:100px}.fp-section-head{display:flex;justify-content:space-between;border-top:1px solid #ffffff25;padding:18px 0 30px}.fp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:70px 26px}.fp-card{color:inherit;text-decoration:none;min-width:0}.fp-cover{position:relative;aspect-ratio:1.25;background:#1B1D19;overflow:hidden}.fp-cover img{width:100%;height:100%;object-fit:cover;transition:transform .7s cubic-bezier(.2,.7,.2,1)}.fp-card:hover .fp-cover img{transform:scale(1.035)}.fp-art{height:100%;display:flex;align-items:flex-end;padding:28px;background:radial-gradient(circle at 70% 30%,#B88A6566,transparent 35%),linear-gradient(135deg,#252923,#121411)}.fp-art-1{background:radial-gradient(circle at 25% 35%,#85877D88,transparent 38%),#1C201B}.fp-art-2{background:radial-gradient(circle at 75% 65%,#C7B99F77,transparent 35%),#25201B}.fp-art-3{background:linear-gradient(140deg,#2B2C27,#171815)}.fp-art span{font-size:12px;letter-spacing:.2em;color:#D8D2C7}.fp-open{position:absolute;right:16px;top:16px;background:#111211cc;border-radius:50%;width:38px;height:38px;display:grid;place-items:center}.fp-meta{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding-top:18px}.fp-meta p{font-size:9px;color:#B88A65;letter-spacing:.14em;text-transform:uppercase;margin:0 0 9px}.fp-meta h2{font-size:clamp(23px,3vw,34px);font-weight:500;letter-spacing:-.05em;margin:0}.fp-meta>span{font-size:10px;color:#85877D;padding-top:4px}.fp-description{font-size:12px;color:#A9A397;line-height:1.6;max-width:50ch}.fp-loading,.fp-empty{padding:70px 0;color:#A9A397}.fp-empty h2{font-size:clamp(32px,5vw,55px);font-weight:500;letter-spacing:-.06em;color:#D8D2C7}.fp-error{color:#E0A09A}.fp-footer{border-top:1px solid #ffffff22;padding:30px 0;display:flex;justify-content:space-between;font-size:9px;letter-spacing:.16em;color:#85877D}
      @media(max-width:700px){.fp-nav>span{display:none}.fp-hero{padding:100px 0 80px}.fp-grid{grid-template-columns:1fr;gap:45px}.fp-footer{gap:20px;flex-wrap:wrap}}
      @media(prefers-reduced-motion:reduce){.fp-cover img{transition:none}}
    `}</style>
  </main>;
}
