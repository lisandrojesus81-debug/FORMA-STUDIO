import { NextRequest, NextResponse } from "next/server";

async function authenticated(request: NextRequest) {
  const access = request.cookies.get("forma_access_token")?.value;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!access || !url || !key) return null;
  const base = url.replace(/\/$/, "");
  const response = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: key, Authorization: `Bearer ${access}` }, cache: "no-store",
  }).catch(() => null);
  if (!response?.ok) return null;
  return { access, base, key, user: await response.json() };
}

export async function GET(request: NextRequest) {
  const auth = await authenticated(request);
  if (!auth) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const response = await fetch(
    `${auth.base}/rest/v1/profiles?select=id,full_name,avatar_url,account_tier,created_at&id=eq.${encodeURIComponent(auth.user.id)}&limit=1`,
    { headers: { apikey: auth.key, Authorization: `Bearer ${auth.access}` }, cache: "no-store" },
  );
  if (!response.ok) return NextResponse.json({ error: "Your profile could not be loaded." }, { status: 502 });
  const rows = await response.json();
  const profile = rows[0] || { id: auth.user.id, full_name: auth.user.user_metadata?.full_name || "", avatar_url: null, account_tier: "free" };
  return NextResponse.json({ profile: { ...profile, email: auth.user.email } });
}

export async function PATCH(request: NextRequest) {
  const auth = await authenticated(request);
  if (!auth) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const fullName = typeof body.full_name === "string" ? body.full_name.trim().slice(0, 80) : "";
  if (fullName.length < 2) return NextResponse.json({ error: "Your name must contain at least 2 characters." }, { status: 400 });

  const response = await fetch(
    `${auth.base}/rest/v1/profiles?id=eq.${encodeURIComponent(auth.user.id)}`,
    {
      method: "PATCH",
      headers: { apikey: auth.key, Authorization: `Bearer ${auth.access}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify({ full_name: fullName, updated_at: new Date().toISOString() }),
      cache: "no-store",
    },
  );
  if (!response.ok) return NextResponse.json({ error: "Your profile could not be saved. Check that the FORMA profile migration is installed." }, { status: 502 });
  const rows = await response.json().catch(() => []);
  await fetch(`${auth.base}/auth/v1/user`, {
    method: "PUT",
    headers: { apikey: auth.key, Authorization: `Bearer ${auth.access}`, "Content-Type": "application/json" },
    body: JSON.stringify({ data: { full_name: fullName } }),
    cache: "no-store",
  }).catch(() => null);
  return NextResponse.json({ profile: rows[0] || { full_name: fullName }, ok: true });
}
