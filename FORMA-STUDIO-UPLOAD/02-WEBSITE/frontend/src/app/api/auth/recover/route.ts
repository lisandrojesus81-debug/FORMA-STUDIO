import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Authentication is not configured. Check the Supabase environment variables in Vercel." }, { status: 503 });
  const email = String((await request.json().catch(() => ({}))).email ?? "").trim().toLowerCase();
  if (!/^\\S+@\\S+\\.\\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  const redirect = encodeURIComponent(`${request.nextUrl.origin}/reset-password`);
  const response = await fetch(`${url.replace(/\\/$/, "")}/auth/v1/recover?redirect_to=${redirect}`, {
    method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ email }), cache: "no-store",
  });
  if (!response.ok) return NextResponse.json({ error: "We couldn't send the email. Try again in a few minutes." }, { status: 502 });
  return NextResponse.json({ message: "If that account exists, a reset link is on its way." });
}
