"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Row = { id: string; title?: string; subject?: string; file_name?: string; summary?: string; description?: string; body?: string; status?: string; category?: string; progress?: number | null; deadline?: string | null; created_at?: string; updated_at?: string; preview_url?: string; request_type?: string; budget_range?: string; timeline?: string };
const paths: Record<string, string> = { Overview: "projects", "My projects": "projects", Messages: "messages", Templates: "templates", Files: "files", Activity: "activity", "Start a project": "builder", "Request a website": "requests", "Creative resources": "resources" };
const categories = ["Website", "Branding", "Video & content", "Marketing", "Other"];
const templateConfig = (category: string) => {
  const kind = category.toLowerCase();
  const dark = /saas|agency|brand/.test(kind);
  const theme = { background: dark ? "#171915" : "#F3F0E9", foreground: dark ? "#EAE5DA" : "#20211D", accent: dark ? "#B88A65" : "#986B4C", font: /portfolio|editorial/.test(kind) ? "Georgia" : "Inter" };
  const content = /store|shop/.test(kind) ? [["hero","Discover the considered edit.","A curated collection designed around quality, detail and everyday use."],["features","The collection","Explore the pieces, compare details and find your next favourite."],["contact","Need a hand?","Get in touch with our team for help with your order."]] : /portfolio|personal/.test(kind) ? [["hero","Selected work. Distinct point of view.","A collection of projects, ideas and experiments shaped with intention."],["features","Featured projects","A closer look at selected work and the thinking behind it."],["contact","Have a project in mind?","Let's make something meaningful together."]] : /saas|app/.test(kind) ? [["hero","A clearer way to move forward.","Bring your workflow, your team and your next big idea into one focused space."],["features","Built for your workflow","Powerful tools, thoughtful details and a simpler way to get things done."],["contact","Ready to get started?","See how the platform can work for your team."]] : [["hero","Make your next move.","A clear introduction to your brand, your work and what makes it different."],["features","What we do","A considered selection of services, features or key benefits."],["contact","Let's build something.","Give visitors a clear next step."]];
  return { version: 1, theme, sections: content.map((item, index) => ({ id: "template-" + (index + 1), type: item[0], title: item[1], body: item[2], enabled: true })) };
};

const resources = [
  { title: "Website project brief", category: "Planning", description: "Define the audience, purpose, pages, features and content before design starts.", content: "PROJECT GOAL\nTARGET AUDIENCE\nMAIN ACTION\nREQUIRED PAGES\nFEATURES\nCONTENT NEEDED\nVISUAL REFERENCES\nSUCCESS CRITERIA" },
  { title: "Brand identity checklist", category: "Branding", description: "A practical checklist for building a consistent visual identity.", content: "BRAND POSITIONING\nAUDIENCE\nBRAND PERSONALITY\nLOGO VARIATIONS\nCOLOUR PALETTE\nTYPOGRAPHY\nGRAPHIC ELEMENTS\nBRAND GUIDELINES" },
  { title: "Content launch planner", category: "Marketing", description: "Organise a launch across social channels and website content.", content: "CAMPAIGN OBJECTIVE\nKEY MESSAGE\nCONTENT PILLARS\nCHANNELS\nPUBLISHING CALENDAR\nCALL TO ACTION\nRESULTS TO TRACK" },
  { title: "Creative direction board", category: "Design", description: "Collect the references and decisions that shape a creative project.", content: "MOOD\nREFERENCES\nCOLOURS\nTYPE\nIMAGE STYLE\nMOTION\nDO / DON'T" }
];

export default function Panel({ section }: { section: string }) {
  const router = useRouter();
  const path = paths[section];
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Website");
  const load = useCallback(async (method = "GET", body?: object, endpoint = path) => {
    try {
      const r = await fetch(`/api/workspace/${endpoint}`, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body && JSON.stringify(body) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setError("");
      if (method === "GET") setRows(data); else if (method === "POST") { setSuccess("Saved successfully."); setRows(await (await fetch(`/api/workspace/${endpoint}`)).json()); }
      return true;
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); return false; }
  }, [path]);
  useEffect(() => { if (["projects","messages","templates","files","activity","requests"].includes(path)) queueMicrotask(() => load()); }, [path, load]);

  async function submitProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setBusy(true); setSuccess(""); setError("");
    const values = Object.fromEntries(new FormData(form));
    try {
      const r = await fetch("/api/workspace/projects", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ title:values.title, description:values.description, category:values.category }) });
      const data = await r.json(); if (!r.ok) throw new Error(data.error || "Could not create project.");
      router.push(`/workspace/projects/${data.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create project."); }
    finally { setBusy(false); }
  }
  async function submitRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setBusy(true); setSuccess("");
    const fd = new FormData(form);
    const payload: Record<string, unknown> = Object.fromEntries(fd);
    payload.pages = fd.getAll("pages"); payload.features = fd.getAll("features");
    try {
      const r = await fetch("/api/project-requests", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
      const data = await r.json(); if (!r.ok) throw new Error(data.error || "Could not submit request.");
      setSuccess("Your brief has been saved. You can track it in this workspace."); form.reset(); await load("GET", undefined, "requests");
    } catch(e) { setError(e instanceof Error ? e.message : "Could not submit request."); }
    setBusy(false);
  }
  async function useTemplate(row: Row) {
    setBusy(true); setSuccess(""); setError("");
    try {
      const r = await fetch("/api/workspace/projects", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ title: `${row.title} — New project`, description: row.description || "", category: row.category || "Website", builder_config: templateConfig(row.category || "Website") }) });
      const data = await r.json(); if (!r.ok) throw new Error(data.error || "Could not start this template.");
      router.push(`/workspace/projects/${data.id}`);
    } catch(e) { setError(e instanceof Error ? e.message : "Could not start this template."); }
    finally { setBusy(false); }
  }
  if (!path) return <section className="forma-panel"><h3>Account settings</h3><p>Update your personal details and manage your account.</p><a className="link" href="/account">Manage your account ↗</a></section>;

  if (path === "builder") return <section className="forma-panel forma-builder">
    <div className="forma-panel-heading"><div><p className="forma-eyebrow">PROJECT BUILDER</p><h2>Turn an idea into a project.</h2></div></div>
    <p className="forma-panel-intro">Start with a blank canvas. Define what you want to make and FORMA will keep the project organised in your workspace.</p>
    <form className="forma-auth-form" onSubmit={submitProject}>
      <label>What are we creating?<input name="title" required minLength={2} maxLength={120} placeholder="e.g. My new creative portfolio" /></label>
      <label>Project type<select name="category" value={selectedCategory} onChange={e=>setSelectedCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Describe your idea<textarea name="description" rows={5} maxLength={2000} placeholder="What is the idea? Who is it for? What should it help you achieve?" /></label>
      {error && <p className="forma-form-error">{error}</p>}{success && <p className="forma-form-success">{success}</p>}
      <button className="forma-primary-button" disabled={busy}>{busy ? "Creating…" : "Create my project ↗"}</button>
    </form>
    <p className="forma-builder-foot">Not sure where to start? Browse Templates or use the Website Request brief.</p>
  </section>;

  if (path === "requests") return <section className="forma-panel forma-builder">
    <p className="forma-eyebrow">WORK WITH FORMA</p><h2>Tell us what you want to build.</h2>
    <p className="forma-panel-intro">Share the essentials. This sends a project brief to the FORMA team for review; it is not an instant booking or a confirmed quote.</p>
    <form className="forma-auth-form forma-request-form" onSubmit={submitRequest}>
      <label>What do you need?<select name="request_type"><option value="website">Website design & development</option><option value="branding">Brand identity & graphic design</option><option value="video">Video editing & content</option><option value="marketing">Digital growth & marketing</option><option value="other">Something else</option></select></label>
      <label>Project name<input name="title" required minLength={3} maxLength={140} placeholder="e.g. Website for my business" /></label>
      <label>Business or brand name<input name="business_name" maxLength={140} placeholder="Your brand (optional)" /></label>
      <label>What do you want to achieve?<textarea name="description" required minLength={10} maxLength={5000} rows={5} placeholder="Describe the idea, problem or service…" /></label>
      <label>Who is it for?<textarea name="audience" rows={2} maxLength={1200} placeholder="Describe your audience…" /></label>
      <label>What should the project accomplish?<textarea name="goals" rows={3} maxLength={2000} placeholder="Your goals and the main action visitors should take…" /></label>
      <fieldset><legend>Pages you may need</legend><div className="forma-choice-grid">{["Home","About","Services","Portfolio","Shop","Contact","Blog"].map(x=><label key={x}><input type="checkbox" name="pages" value={x}/>{x}</label>)}</div></fieldset>
      <fieldset><legend>Features you may need</legend><div className="forma-choice-grid">{["Contact form","Booking","Online payments","User accounts","CMS / blog","Multilingual","Animations","Analytics"].map(x=><label key={x}><input type="checkbox" name="features" value={x}/>{x}</label>)}</div></fieldset>
      <label>Visual direction<input name="style_preferences" maxLength={1000} placeholder="e.g. Minimal, editorial, bold, warm…" /></label>
      <div className="forma-form-two"><label>Budget range<select name="budget_range"><option value="">Not sure yet</option><option>Under €500</option><option>€500–€1,500</option><option>€1,500–€3,000</option><option>€3,000–€5,000</option><option>€5,000+</option></select></label><label>Ideal timeline<select name="timeline"><option value="">Flexible</option><option>As soon as possible</option><option>Within 1 month</option><option>1–3 months</option><option>3+ months</option></select></label></div>
      <label>Reference links<input name="reference_urls" placeholder="https://… (optional)" /></label>
      {error && <p className="forma-form-error">{error}</p>}{success && <p className="forma-form-success">{success}</p>}
      <button className="forma-primary-button" disabled={busy}>{busy ? "Sending brief…" : "Send project brief ↗"}</button>
    </form>
    <div className="forma-request-history"><p className="forma-eyebrow">YOUR SUBMISSIONS</p><h3>Recent project requests</h3>
      {!rows ? <p className="forma-muted-note">Loading your requests…</p> : rows.length === 0 ? <p className="forma-muted-note">Your submitted briefs will appear here.</p> : rows.map(item=><article className="forma-work-row" key={item.id}><div><h3>{item.title}</h3><p>{item.request_type?.replaceAll("_"," ")}</p><small>{item.status?.replaceAll("_"," ")}</small></div><span className="forma-request-date">{item.created_at ? new Date(item.created_at).toLocaleDateString() : ""}</span></article>)}
    </div>
  </section>;

  if (path === "resources") return <section className="forma-panel"><p className="forma-eyebrow">CREATIVE TOOLKIT</p><h2>Useful elements for your next idea.</h2><p className="forma-panel-intro">Copy these structured checklists into your notes or use them to prepare a project brief.</p><div className="forma-template-grid">{resources.map(item=><article className="forma-template-card" key={item.title}><span>{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><button className="forma-secondary-button" onClick={()=>navigator.clipboard.writeText(item.content)}>Copy checklist ↗</button></article>)}</div></section>;

  return <section className="forma-panel">
    <div className="forma-panel-heading"><div><p className="forma-eyebrow">{path === "templates" ? "START WITH A FOUNDATION" : "YOUR WORKSPACE"}</p><h2>{path === "projects" ? "Your projects. Design them your way." : path === "templates" ? "Explore templates." : path === "requests" ? "Your requests." : section + "."}</h2></div><span className="forma-panel-count">{rows?.length ?? "—"} ITEMS</span></div>
    {path === "templates" && <p className="forma-panel-intro">Choose a starting point. Each template creates a new project in your workspace, ready for your own details.</p>}
    {error && <p className="forma-form-error" role="alert">{error}</p>}{success && <p className="forma-form-success">{success}</p>}
    {!rows ? (!error && <p>Loading…</p>) : rows.length === 0 ? <div className="forma-empty-state"><div className="forma-empty-icon">＋</div><h3>{path === "projects" ? "Your first project starts here." : "Nothing here yet."}</h3><p>{path === "projects" ? "Create a project from scratch or explore a template to get moving." : "New items will appear here as you use your FORMA workspace."}</p><a href={path === "projects" ? "/workspace" : "/workspace"}>Back to workspace ↗</a></div> : path === "templates" ? <div className="forma-template-grid">{rows.map(row=><article className="forma-template-card" key={row.id}><div className="forma-template-preview"><span>{(row.category || "FORMA").toUpperCase()}</span><strong>{row.title}</strong><i/><i/><i/></div><span>{row.category || "Creative"}</span><h3>{row.title}</h3><p>{row.description}</p><button className="forma-secondary-button" disabled={busy} onClick={()=>useTemplate(row)}>Use this template ↗</button></article>)}</div> : path === "projects" ? <div className="forma-project-grid">{rows.map(row=>{ const status=(row.status || "pending").replaceAll("_"," "); const progress=typeof row.progress === "number" ? Math.max(0,Math.min(100,row.progress)) : null; return <article className="forma-project-card" key={row.id}><div className="forma-project-cover"><span className="forma-project-category">{row.category || "Creative project"}</span><span className="forma-project-mark">{(row.title || "F").trim().slice(0,1).toUpperCase()}</span><span className="forma-project-id">FORMA / PROJECT</span></div><div className="forma-project-card-body"><div className="forma-project-card-top"><span className={`forma-project-status status-${(row.status || "pending").replaceAll("_","-")}`}>{status}</span><span className="forma-project-date">{row.updated_at || row.created_at ? `Updated ${new Date(row.updated_at || row.created_at!).toLocaleDateString()}` : "New project"}</span></div><h3>{row.title || "Untitled project"}</h3><p className="forma-project-description">{row.description?.trim() || "Your project space is ready. Add a description when you are ready to define the brief."}</p>{progress !== null && <div className="forma-project-progress"><div><span>Progress</span><strong>{progress}%</strong></div><i><span style={{width:`${progress}%`}}/></i></div>}<div className="forma-project-card-footer"><span>{row.deadline ? `Due ${new Date(row.deadline).toLocaleDateString()}` : "FORMA WORKSPACE"}</span><a className="forma-project-open" href={`/workspace/projects/${row.id}`}>Open visual builder ↗</a></div></div></article>})}</div> : rows.map(row=><article key={row.id} className="forma-work-row"><div><h3>{row.title || row.subject || row.file_name || row.summary || "Workspace item"}</h3><p>{row.description || row.body || row.request_type || ""}</p><small>{row.status?.replaceAll("_"," ") || (row.created_at ? new Date(row.created_at).toLocaleDateString() : "")}</small></div></article>)}
  </section>;
}
