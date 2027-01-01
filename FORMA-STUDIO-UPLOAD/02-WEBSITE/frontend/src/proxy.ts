import { NextRequest, NextResponse } from "next/server";

/** Blocks cross-site writes and renews the Supabase session before it expires. */
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/") && req.method !== "GET") {
    const origin = req.headers.get("origin");
    let same = false;
    try { same = !!origin && new URL(origin).host === req.headers.get("host"); } catch {}
    if (!same) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    if (req.nextUrl.pathname.startsWith("/api/auth/")) return NextResponse.next();
  }
  const refresh = req.cookies.get("forma_refresh_token")?.value;
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!refresh || !url || !key) return NextResponse.next();
  try {
    const access = req.cookies.get("forma_access_token")?.value;
    if (access && JSON.parse(atob(access.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000 > Date.now() + 60000) return NextResponse.next();
  } catch {}
  const r = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: refresh }) }).catch(() => null);
  if (!r?.ok) return NextResponse.next();
  const s = await r.json();
  req.cookies.set("forma_access_token", s.access_token);
  req.cookies.set("forma_refresh_token", s.refresh_token);
  const res = NextResponse.next({ request: { headers: req.headers } });
  const opts = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 604800 };
  res.cookies.set("forma_access_token", s.access_token, opts);
  res.cookies.set("forma_refresh_token", s.refresh_token, opts);
  return res;
}
export const config = { matcher: ["/workspace/:path*", "/api/:path*"] };
