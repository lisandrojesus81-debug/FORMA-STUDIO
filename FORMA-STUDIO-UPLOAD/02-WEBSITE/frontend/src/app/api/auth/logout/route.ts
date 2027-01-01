import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const store = await cookies();
  const access = store.get("forma_access_token")?.value;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (access && url && key) {
    await fetch(`${url.replace(/\\/$/, "")}/auth/v1/logout`, {
      method: "POST", headers: { apikey: key, Authorization: `Bearer ${access}` }, cache: "no-store",
    }).catch(() => null);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set("forma_access_token", "", { path: "/", maxAge: 0 });
  response.cookies.set("forma_refresh_token", "", { path: "/", maxAge: 0 });
  return response;
}
