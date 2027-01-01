import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("forma_access_token", "", { path: "/", maxAge: 0 });
  response.cookies.set("forma_refresh_token", "", { path: "/", maxAge: 0 });
  return response;
}
