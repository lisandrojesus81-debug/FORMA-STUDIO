"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";

export default function Recovery({ reset }: { reset?: boolean }) {
  const [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (reset) data.token = new URLSearchParams(location.hash.slice(1)).get("access_token") ?? "";
    setBusy(true);
    try {
      const r = await fetch(`/api/auth/${reset ? "reset" : "recover"}`, { method: "POST", body: JSON.stringify(data) });
      const out = await r.json();
      setMessage(out.message || out.error);
    } catch { setMessage("No connection. Try again."); }
    setBusy(false);
  }
  return <main className="wrap"><h2>{reset ? "Choose a new password" : "Reset your password"}</h2>
    <form className="forma-auth-form" onSubmit={submit}>
      {reset ? <label>New password<input name="password" type="password" autoComplete="new-password" required minLength={8} /></label>
        : <label>Email<input name="email" type="email" autoComplete="email" required /></label>}
      <button className="forma-primary-button" disabled={busy}>{busy ? "Please wait…" : reset ? "Save password" : "Send reset link"}</button>
      <p role="status">{message}</p>
      <Link href="/login">Back to sign in</Link>
    </form></main>;
}
