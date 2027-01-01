import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
  const email = String((await request.json().catch(() => ({}))).email ?? "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  const back = encodeURIComponent(`${request.headers.get("origin")}/reset-password`);
  const r = await fetch(`${url}/auth/v1/recover?redirect_to=${back}`, { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
  if (!r.ok) return NextResponse.json({ error: "We couldn't send the email. Try again in a few minutes." }, { status: 502 });
  return NextResponse.json({ message: "If that account exists, a reset link is on its way." });
}
