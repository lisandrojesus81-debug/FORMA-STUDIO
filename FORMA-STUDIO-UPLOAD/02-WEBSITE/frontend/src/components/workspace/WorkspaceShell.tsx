"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Panel from "./Panel";
import Link from "next/link";

const nav = [{ label: "Overview", icon: "◫" }, { label: "My projects", icon: "▧" }, { label: "Start a project", icon: "＋" }, { label: "Request a website", icon: "↗" }, { label: "Templates", icon: "▤" }, { label: "Creative resources", icon: "⌘" }, { label: "Messages", icon: "✉" }, { label: "Files", icon: "⌁" }, { label: "Activity", icon: "↗" }];

export default function WorkspaceShell({ name, email }: { name: string; email: string }) {
  const [active, setActive] = useState("Overview");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [menu, setMenu] = useState(false);
  const router = useRouter();
  function changeTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next); document.documentElement.dataset.workspaceTheme = next;
  }
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); window.dispatchEvent(new Event("forma:auth-changed")); router.push("/login"); router.refresh(); }
  return <main className={`forma-workspace ${theme}`} data-theme={theme}>
    <aside className={`forma-sidebar ${menu ? "open" : ""}`}>
      <Link href="/" className="forma-workspace-logo">FORMA<span>.</span><small>WORKSPACE</small></Link>
      <p className="forma-side-label">WORKSPACE</p>
      <nav>{nav.map(item => <button key={item.label} className={active === item.label ? "active" : ""} onClick={() => { setActive(item.label); setMenu(false); }}><span>{item.icon}</span>{item.label}</button>)}</nav>
      <div className="forma-sidebar-bottom"><button onClick={() => setActive("Settings")}><span>⚙</span>Settings</button><button onClick={logout}><span>↗</span>Sign out</button></div>
    </aside>
    <section className="forma-workspace-main">
      <header className="forma-workspace-topbar liquid-glass"><button className="forma-mobile-menu" onClick={() => setMenu(!menu)}>☰</button><div className="forma-breadcrumb">Workspace <span>/</span> {active}</div><div className="forma-top-actions"><button className="forma-theme-toggle" onClick={changeTheme}>{theme === "dark" ? "☼ Light mode" : "◐ Dark mode"}</button><Link href="/account" aria-label="Open account settings" title="Your account" className="forma-avatar">{name.slice(0,1).toUpperCase()}</Link></div></header>
      <div className="forma-dashboard-content">
        <div className="forma-welcome-row"><div><p className="forma-eyebrow">YOUR CREATIVE SPACE</p><h1>{active === "Overview" ? <>Good to have you back,<br/><em>{name}.</em></> : active + "."}</h1><p className="forma-dashboard-subtitle">{active === "Overview" ? "Your ideas, projects and resources — all in one place." : `Your ${active.toLowerCase()} space is ready to grow.`}</p></div><div className="forma-account-chip"><Link href="/account" aria-label="Open account settings" className="forma-avatar">{name.slice(0,1).toUpperCase()}</Link><div><strong>{name}</strong><small>{email}</small></div></div></div>
        <Panel key={active} section={active} />
        <footer className="forma-dashboard-footer"><span>FORMA WORKSPACE</span><span>DESIGNED TO MOVE IDEAS FORWARD.</span></footer>
      </div>
    </section>
  </main>;
}
