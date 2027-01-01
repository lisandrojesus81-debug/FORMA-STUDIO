
import { NextRequest, NextResponse } from "next/server";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

export async function POST(request: NextRequest) {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;

  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { error: "Authentication is not configured." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null) as {
    access_token?: string;
    refresh_token?: string;
  } | null;

  const accessToken = body?.access_token || "";
  const refreshToken = body?.refresh_token || "";

  if (!accessToken || !refreshToken) {
    return NextResponse.json(
      { error: "Invalid authentication tokens." },
      { status: 400 }
    );
  }

  const verification = await fetch(
    `${url.replace(/\/$/, "")}/auth/v1/user`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    }
  );

  if (!verification.ok) {
    return NextResponse.json(
      { error: "Email verification failed." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ ok: true });

  response.cookies.set("forma_access_token", accessToken, cookieOptions);
  response.cookies.set("forma_refresh_token", refreshToken, cookieOptions);

  return response;
}
