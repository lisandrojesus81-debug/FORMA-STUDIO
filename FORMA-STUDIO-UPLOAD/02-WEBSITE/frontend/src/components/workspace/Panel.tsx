"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";

type Row = { id: string; title?: string; subject?: string; file_name?: string; summary?: string; description?: string; body?: string; status?: string };
const paths: Record<string, string> = { Overview: "projects", "My projects": "projects", Messages: "messages", Templates: "templates", Files: "files", Activity: "activity" };

export default function Panel({ section }: { section: string }) {
  const path = paths[section];
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async (method = "GET", body?: object) => {
    try {
      const r = await fetch(`/api/workspace/${path}`, { method, body: body && JSON.stringify(body) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setError("");
      if (method === "GET") setRows(data); else setRows(await (await fetch(`/api/workspace/${path}`)).json());
      return true;
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); return false; }
  }, [path]);
  useEffect(() => { if (path) queueMicrotask(() => load()); }, [path, load]);
  if (!path) return <section className="forma-panel"><div className="row"><h3>Account settings</h3><p>Update your personal details, review your account and manage your sign-in access.</p><a className="link" href="/account">Manage your account ↗</a></div></section>;

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (await load("POST", Object.fromEntries(new FormData(form)))) form.reset();
  }
  return <section className="forma-panel">
    {path === "projects" && <form className="forma-auth-form" onSubmit={create}>
      <label>New project<input name="title" required minLength={2} maxLength={120} placeholder="Project title" /></label>
      <label>Description<input name="description" maxLength={2000} /></label>
      <button className="forma-primary-button">Create project</button>
    </form>}
    {error && <p className="forma-form-error" role="alert">{error}</p>}
    {!rows ? (!error && <p>Loading…</p>) : rows.length === 0 ? <p>Nothing here yet.</p> : rows.map(row => <article key={row.id} className="row">
      <h3>{row.title || row.subject || row.file_name || row.summary}</h3>
      <p>{row.description || row.body}</p>
      {path === "projects" && <p className="chips">
        <select aria-label={`Status of ${row.title}`} value={row.status} onChange={e => load("PATCH", { id: row.id, status: e.target.value })}>
          {["pending", "in_progress", "in_review", "completed", "cancelled"].map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <button className="link" onClick={() => { if (window.confirm(`Delete "${row.title}"?`)) load("DELETE", { id: row.id }); }}>Delete</button>
      </p>}
    </article>)}
  </section>;
}
