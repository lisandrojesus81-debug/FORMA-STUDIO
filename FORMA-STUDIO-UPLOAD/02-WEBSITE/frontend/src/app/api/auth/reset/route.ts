import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
  const { token, password } = await request.json().catch(() => ({}));
  if (typeof token !== "string" || typeof password !== "string" || password.length < 8 || password.length > 72)
    return NextResponse.json({ error: "Use a password with 8 to 72 characters and a valid reset link." }, { status: 400 });
  const r = await fetch(`${url}/auth/v1/user`, { method: "PUT", headers: { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
  if (!r.ok) return NextResponse.json({ error: "This link has expired or the password was rejected." }, { status: 400 });
  return NextResponse.json({ message: "Password updated. You can sign in now." });
}
