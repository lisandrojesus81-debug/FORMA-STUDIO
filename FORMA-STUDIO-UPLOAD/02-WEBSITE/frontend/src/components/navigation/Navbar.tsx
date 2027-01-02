"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const load = () => fetch("/api/auth/me", { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(d => setSignedIn(!!d?.user)).catch(() => setSignedIn(false));
    load();
    window.addEventListener("forma:auth-changed", load);
    return () => window.removeEventListener("forma:auth-changed", load);
  }, []);
  return (
    <header className="f-nav">
      <Link href="/" className="f-logo">forma</Link>
      <button className="f-burger" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav className={open ? "open" : ""}>
        {["services", "work", "about", "contact"].map(p => <Link key={p} href={`/${p}`} onClick={() => setOpen(false)}>{p[0].toUpperCase() + p.slice(1)}</Link>)}
        <Link className="f-account" href={signedIn ? "/workspace" : "/login"}>{signedIn ? "Workspace" : "Sign in"}</Link>
      </nav>
    </header>
  );
}
