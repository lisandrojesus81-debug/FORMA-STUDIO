"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Panel from "./Panel";
import Prefs from "@/components/ui/Prefs";
import Link from "next/link";

const groups: Record<string, string[]> = {
  Home: ["Overview", "Activity"],
  Projects: ["My projects", "Start a project", "Request a website"],
  Library: ["Templates", "Creative resources", "Files"],
  Inbox: ["Messages"],
};

export default function WorkspaceShell({ name, email }: { name: string; email: string }) {
  const [active, setActive] = useState("Overview");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => { const sync = () => setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark"); sync(); addEventListener("forma:theme", sync); return () => removeEventListener("forma:theme", sync); }, []);
  const group = Object.keys(groups).find(key => groups[key].includes(active)) ?? "";
  const router = useRouter();
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); window.dispatchEvent(new Event("forma:auth-changed")); router.push("/login"); router.refresh(); }
  return <main className={`forma-workspace ${theme}`} data-theme={theme}>
    <aside className="x-side">
      <Link href="/" className="x-logo">FORMA.</Link>
      <nav aria-label="Workspace">{Object.keys(groups).map(key => <button key={key} aria-current={group === key ? "page" : undefined} onClick={() => setActive(groups[key][0])}>{key}</button>)}<Link href="/account">Account</Link></nav>
      <div><button onClick={() => setActive("Settings")}>Settings</button><button onClick={logout}>Sign out</button></div>
    </aside>
    <section className="forma-workspace-main">
      <header className="x-top"><div className="x-tabs">{(groups[group] ?? []).map(item => <button key={item} aria-current={active === item ? "page" : undefined} onClick={() => setActive(item)}>{item}</button>)}</div><Prefs /><Link href="/account" aria-label="Open account settings" className="forma-avatar">{name.slice(0,1).toUpperCase()}</Link></header>
      <div className="forma-dashboard-content">
        <h1 className="x-title">{active === "Overview" ? `Hello, ${name}` : active}</h1>
        {active === "Overview" && <div className="f-tiles">
          {["Start a project", "My projects", "Messages"].map(item => <button key={item} onClick={() => setActive(item)}>{item}</button>)}
          <Link href="/account"><span>Account</span><small>{email}</small></Link>
        </div>}
        <Panel key={active} section={active} />
      </div>
    </section>
  </main>;
}
