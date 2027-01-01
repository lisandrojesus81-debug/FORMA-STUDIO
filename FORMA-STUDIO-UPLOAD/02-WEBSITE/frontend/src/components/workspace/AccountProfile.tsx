"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Profile = { full_name: string; avatar_url: string | null; account_tier: string; created_at?: string; email: string };

export default function AccountProfile({ initialName, email }: { initialName: string; email: string }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>({ full_name: initialName, avatar_url: null, account_tier: "free", email });
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/account/profile", { cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Profile unavailable.");
        if (active && data.profile) setProfile((current) => ({ ...current, ...data.profile }));
      })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Profile unavailable."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);

  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true); setError(""); setMessage("");
    try {
      const form = new FormData(); form.append("avatar", file);
      const response = await fetch("/api/account/avatar", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not upload your image.");
      setProfile(current => ({ ...current, avatar_url: data.avatar_url }));
      setMessage("Profile image updated.");
      window.dispatchEvent(new Event("forma:auth-changed"));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not upload your image."); }
    finally { setUploading(false); input.value = ""; }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: profile.full_name }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your profile.");
      setMessage("Your profile has been updated.");
      router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save your profile."); }
    finally { setSaving(false); }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event("forma:auth-changed"));
    router.replace("/");
    router.refresh();
  }

  const initials = profile.full_name.trim().slice(0, 1).toUpperCase() || "F";
  return <main className="min-h-screen bg-[#111211] px-5 pb-20 pt-28 text-[#E5E0D7] md:px-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="text-xl font-semibold tracking-tight">FORMA<span className="text-[#B88A65]">.</span></Link>
      <div className="mt-12 flex flex-wrap items-end justify-between gap-5">
        <div><p className="text-[10px] uppercase tracking-[0.22em] text-[#B88A65]">Your personal space</p><h1 className="mt-3 text-4xl font-medium tracking-tight md:text-6xl">Your account.</h1><p className="mt-3 text-sm text-[#A9A397]">Manage your profile and your FORMA Workspace access.</p></div>
        <Link href="/workspace" className="rounded-full border border-white/15 px-5 py-3 text-xs transition hover:border-[#B88A65]">Open Workspace ↗</Link>
      </div>
      <section className="mt-10 grid gap-5 md:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.035] p-7">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[#B88A65]/50 bg-[#B88A65]/15 text-3xl text-[#E8D6C2]">{profile.avatar_url ? <span className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url("${profile.avatar_url}")` }} /> : initials}</div>
          <label className="mt-4 inline-flex cursor-pointer rounded-full border border-white/15 px-4 py-2 text-xs text-[#D8D2C7] hover:border-[#B88A65]">{uploading ? "Uploading…" : "Change profile image"}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadAvatar} disabled={uploading} className="sr-only" /></label>
          <p className="mt-2 text-[11px] text-[#817D74]">JPG, PNG or WebP · up to 2 MB</p>
          <h2 className="mt-5 text-xl font-medium">{profile.full_name || initialName}</h2><p className="mt-1 break-all text-sm text-[#A9A397]">{profile.email}</p>
          <div className="mt-6 border-t border-white/10 pt-5"><p className="text-[10px] uppercase tracking-[0.16em] text-[#8F8A80]">Account plan</p><p className="mt-2 capitalize">{profile.account_tier || "Free"} plan</p></div>
        </div>
        <form onSubmit={save} className="rounded-[28px] border border-white/10 bg-white/[0.035] p-7">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#B88A65]">Profile details</p><h2 className="mt-2 text-2xl font-medium">Personal information</h2>
          <label className="mt-7 block text-xs text-[#A9A397]">Full name<input value={profile.full_name} onChange={event => setProfile(current => ({ ...current, full_name: event.target.value }))} disabled={busy} maxLength={80} required minLength={2} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-[#E5E0D7] outline-none focus:border-[#B88A65]" /></label>
          <label className="mt-5 block text-xs text-[#A9A397]">Email address<input value={profile.email} disabled className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-[#827E75]" /></label>
          {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
          {message && <p role="status" className="mt-4 text-sm text-emerald-300">{message}</p>}
          <button disabled={saving || busy} className="mt-6 rounded-full bg-[#B88A65] px-6 py-3 text-xs font-semibold text-[#171512] transition hover:bg-[#D1B18F] disabled:opacity-50">{saving ? "Saving…" : "Save changes"}</button>
        </form>
      </section>
      <div className="mt-8 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-sm text-[#A9A397]">
        <Link href="/forgot-password" className="hover:text-[#D8B18D]">Change password / recover access</Link>
        <button onClick={signOut} className="hover:text-[#D8B18D]">Sign out ↗</button>
      </div>
    </div>
  </main>;
}
