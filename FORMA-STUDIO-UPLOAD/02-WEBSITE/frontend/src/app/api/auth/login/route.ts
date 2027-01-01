import { NextRequest, NextResponse } from "next/server";

const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 24 * 30 };

export async function POST(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Authentication is not configured. Check the Supabase environment variables in Vercel." }, { status: 503 });
  const body = await request.json().catch(() => null) as { email?: string; password?: string } | null;
  const email = body?.email?.trim().toLowerCase() || "";
  const password = body?.password || "";
  if (!/^\\S+@\\S+\\.\\S+$/.test(email) || !password) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });

  const response = await fetch(`${url.replace(/\\/$/, "")}/auth/v1/token?grant_type=password`, {
    method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }), cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) return NextResponse.json({ error: result.msg || result.message || result.error_description || "Email or password is incorrect." }, { status: response.status });

  const next = NextResponse.json({ ok: true });
  next.cookies.set("forma_access_token", result.access_token, cookieOptions);
  next.cookies.set("forma_refresh_token", result.refresh_token, cookieOptions);
  return next;
}
