import { NextRequest, NextResponse } from "next/server";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

/** Renews Supabase sessions on normal page requests so returning users stay signed in. */
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/") && req.method !== "GET") {
    const origin = req.headers.get("origin");
    let same = false;
    try { same = !!origin && new URL(origin).host === req.headers.get("host"); } catch {}
    if (!same) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    if (req.nextUrl.pathname.startsWith("/api/auth/")) return NextResponse.next();
  }

  const refresh = req.cookies.get("forma_refresh_token")?.value;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!refresh || !url || !key) return NextResponse.next();

  try {
    const access = req.cookies.get("forma_access_token")?.value;
    if (access) {
      const payload = JSON.parse(atob(access.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload.exp * 1000 > Date.now() + 120000) return NextResponse.next();
    }
  } catch {}

  const response = await fetch(`${url.replace(/\/$/, "")}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
    cache: "no-store",
  }).catch(() => null);

  if (!response?.ok) return NextResponse.next();
  const session = await response.json();
  if (!session.access_token || !session.refresh_token) return NextResponse.next();

  req.cookies.set("forma_access_token", session.access_token);
  req.cookies.set("forma_refresh_token", session.refresh_token);
  const next = NextResponse.next({ request: { headers: req.headers } });
  next.cookies.set("forma_access_token", session.access_token, cookieOptions);
  next.cookies.set("forma_refresh_token", session.refresh_token, cookieOptions);
  return next;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
