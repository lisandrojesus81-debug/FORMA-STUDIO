"use client";
import { CSSProperties, FormEvent, useCallback, useEffect, useState } from "react";

type Row = { id: string; title?: string; subject?: string; file_name?: string; summary?: string; description?: string; body?: string; status?: string };
const paths: Record<string, string> = { Overview: "projects", "My projects": "projects", Messages: "messages", Templates: "templates", Files: "files", Activity: "activity" };

export default function Panel({ section }: { section: string }) {
  const path = paths[section];
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [spiral, setSpiral] = useState(false);
  const [showSpiralChoice, setShowSpiralChoice] = useState(false);
  const [choiceReady, setChoiceReady] = useState(false);

  const load = useCallback(async (method = "GET", body?: object) => {
    try {
      const r = await fetch(`/api/workspace/${path}`, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body && JSON.stringify(body) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setError("");
      if (method === "GET") setRows(data); else {
        const refreshed = await fetch(`/api/workspace/${path}`);
        setRows(await refreshed.json());
      }
      return true;
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); return false; }
  }, [path]);

  useEffect(() => { if (path) void load(); }, [path, load]);
  useEffect(() => {
    if (path !== "projects" || !rows || rows.length <= 5 || choiceReady) return;
    const saved = window.localStorage.getItem("forma-spiral-gallery");
    if (saved === "enabled" || saved === "disabled") {
      setSpiral(saved === "enabled");
      setChoiceReady(true);
    } else {
      setShowSpiralChoice(true);
      setChoiceReady(true);
    }
  }, [path, rows, choiceReady]);

  if (!path) return <section className="forma-panel"><p>Profile settings are not available yet.</p></section>;

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (await load("POST", Object.fromEntries(new FormData(form)))) form.reset();
  }
  function chooseSpiral(enabled: boolean) {
    setSpiral(enabled);
    window.localStorage.setItem("forma-spiral-gallery", enabled ? "enabled" : "disabled");
    setShowSpiralChoice(false);
  }

  return <section className="forma-panel">
    {path === "projects" && <form className="forma-auth-form" onSubmit={create}>
      <label>New project<input name="title" required minLength={2} maxLength={120} placeholder="Project title" /></label>
      <label>Description<input name="description" maxLength={2000} /></label>
      <button className="forma-primary-button">Create project</button>
    </form>}
    {path === "projects" && rows && rows.length > 5 && <div className="forma-gallery-tools">
      <div><span>YOUR PROJECT GALLERY</span><p>{spiral ? "Spiral Gallery is active." : "Standard project view."}</p></div>
      <button type="button" onClick={() => chooseSpiral(!spiral)}>{spiral ? "Use standard view" : "Try Spiral Gallery"} ↗</button>
    </div>}
    {error && <p className="forma-form-error" role="alert">{error}</p>}
    {!rows ? (!error && <div className="forma-water-inline"><span/>Loading projects…</div>) : rows.length === 0 ? <p>Nothing here yet.</p> :
      <div className={path === "projects" && spiral ? "forma-spiral-gallery" : ""}>
      {rows.map((row, index) => <article key={row.id} className={`row ${path === "projects" && spiral ? "forma-spiral-card" : ""}`} style={path === "projects" && spiral ? { "--spiral-index": index } as CSSProperties : undefined}>
        <h3>{row.title || row.subject || row.file_name || row.summary}</h3>
        <p>{row.description || row.body}</p>
        {path === "projects" && <p className="chips">
          <select aria-label={`Status of ${row.title}`} value={row.status} onChange={e => load("PATCH", { id: row.id, status: e.target.value })}>
            {["pending", "in_progress", "in_review", "completed", "cancelled"].map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
          </select>
          <button className="link" onClick={() => { if (window.confirm(`Delete "${row.title}"?`)) load("DELETE", { id: row.id }); }}>Delete</button>
        </p>}
      </article>)}
      </div>}
    {showSpiralChoice && <div className="forma-gallery-overlay" role="dialog" aria-modal="true" aria-labelledby="spiral-title">
      <div className="forma-gallery-dialog"><p className="forma-eyebrow">A NEW WAY TO EXPLORE</p><h2 id="spiral-title">Your work has grown.</h2><p>You have more than five projects. Want to switch to Spiral Gallery — a more immersive, layered way to browse your collection?</p><div><button onClick={() => chooseSpiral(false)}>Keep current view</button><button className="forma-primary-button" onClick={() => chooseSpiral(true)}>Enable Spiral Gallery ↗</button></div></div>
    </div>}
    <style jsx>{`
      .forma-gallery-tools{display:flex;align-items:center;justify-content:space-between;gap:15px;margin:26px 0;padding:17px 19px;border:1px solid var(--ws-border);border-radius:15px;background:var(--ws-panel-2)}.forma-gallery-tools span{font-size:9px;letter-spacing:.16em;color:var(--ws-accent)}.forma-gallery-tools p{font-size:11px;color:var(--ws-muted);margin:7px 0 0}.forma-gallery-tools button{border:1px solid var(--ws-border);background:var(--ws-panel);color:var(--ws-text);border-radius:99px;padding:10px 14px;font-size:10px;cursor:pointer}
      .forma-spiral-gallery{display:grid;gap:13px;padding:16px 0}.forma-spiral-card{position:relative;margin:0;padding:20px 24px;border:1px solid var(--ws-border);border-radius:15px;background:var(--ws-panel);transition:transform .25s ease, border-color .25s ease}.forma-spiral-card:nth-child(even){margin-left:clamp(0px,4vw,48px);transform:rotate(.7deg)}.forma-spiral-card:nth-child(odd){transform:rotate(-.7deg)}.forma-spiral-card:hover{transform:translateX(5px) rotate(0);border-color:var(--ws-accent)}.forma-water-inline{display:flex;align-items:center;gap:12px;color:var(--ws-muted);font-size:11px;padding:20px 0}.forma-water-inline span{width:18px;height:18px;border:2px solid var(--ws-border);border-top-color:var(--ws-accent);border-radius:50%;animation:forma-spin .8s linear infinite}@keyframes forma-spin{to{transform:rotate(360deg)}}
      .forma-gallery-overlay{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:#090a09b8;backdrop-filter:blur(8px)}.forma-gallery-dialog{width:min(100%,480px);padding:clamp(25px,5vw,40px);border:1px solid var(--ws-border);border-radius:22px;background:var(--ws-panel);color:var(--ws-text);box-shadow:0 25px 100px #0005}.forma-gallery-dialog h2{font-size:clamp(30px,5vw,44px);letter-spacing:-.06em;font-weight:500;margin:0 0 12px}.forma-gallery-dialog>p:not(.forma-eyebrow){font-size:13px;line-height:1.7;color:var(--ws-muted)}.forma-gallery-dialog>div{display:flex;gap:10px;flex-wrap:wrap;margin-top:25px}.forma-gallery-dialog>div>button:first-child{border:1px solid var(--ws-border);border-radius:99px;padding:13px 17px;background:transparent;color:var(--ws-text);cursor:pointer}.forma-gallery-dialog .forma-primary-button{margin:0}
      @media(prefers-reduced-motion:reduce){.forma-spiral-card{transition:none}.forma-water-inline span{animation:none}}
    `}</style>
  </section>;
}
