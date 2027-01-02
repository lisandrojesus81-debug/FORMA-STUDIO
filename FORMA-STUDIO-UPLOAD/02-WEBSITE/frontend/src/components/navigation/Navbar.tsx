"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Prefs from "@/components/ui/Prefs";

export default function Navbar() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const load = () => fetch("/api/auth/me", { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(d => setSignedIn(!!d?.user)).catch(() => setSignedIn(false));
    load();
    window.addEventListener("forma:auth-changed", load);
    return () => window.removeEventListener("forma:auth-changed", load);
  }, []);
  return (
    <>
    <header className="f-nav">
      <Link href="/" className="f-logo">forma</Link>
      <nav>
        {["services", "work", "about", "contact"].map(p => <Link key={p} href={`/${p}`}>{p[0].toUpperCase() + p.slice(1)}</Link>)}
        <Link className="f-account" href={signedIn ? "/account" : "/login"}>{signedIn ? "Account" : "Sign in"}</Link>
        {signedIn && <Link href="/workspace">Workspace</Link>}
      </nav>
      <Prefs />
    </header>
    <nav className="f-dock" aria-label="Main">
      <Link href="/">Home</Link><Link href="/services">Services</Link><Link href="/work">Work</Link>
      <Link href={signedIn ? "/workspace" : "/contact"}>{signedIn ? "Workspace" : "Contact"}</Link>
      <Link href={signedIn ? "/account" : "/login"}>{signedIn ? "Account" : "Sign in"}</Link>
    </nav>
    </>
  );
}
