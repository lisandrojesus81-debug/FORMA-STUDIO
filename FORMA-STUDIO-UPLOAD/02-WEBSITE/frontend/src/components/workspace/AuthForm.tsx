"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const register = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try {
      const response = await fetch(`/api/auth/${register ? "signup" : "login"}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Something went wrong.");
      if (register && result.confirmationRequired) setSuccess(result.message);
      else {
        window.dispatchEvent(new Event("forma:auth-changed"));
        router.push("/workspace");
      }
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  return <form className="forma-auth-form" onSubmit={submit}>
    {register && <label>Full name<input autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required minLength={2}/></label>}
    <label>Email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required/></label>
    <label>Password<input type="password" autoComplete={register ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={register ? 8 : 1}/></label>
    {error && <p className="forma-form-error" role="alert">{error}</p>}
    {success && <p className="forma-form-success" role="status">{success}</p>}
    <button className="forma-primary-button" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"} <span>↗</span></button>
    {!register && <p className="forma-auth-switch"><Link href="/forgot-password">Forgot your password?</Link></p>}
    <p className="forma-auth-switch">{register ? "Already have an account?" : "New to FORMA?"} <Link href={register ? "/login" : "/register"}>{register ? "Sign in" : "Create an account"}</Link></p>
  </form>;
}
