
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
      { error: "Authentication is not configured yet." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null) as {
    name?: string;
    email?: string;
    password?: string;
  } | null;

  const name = body?.name?.trim() || "";
  const email = body?.email?.trim().toLowerCase() || "";
  const password = body?.password || "";

  if (
    name.length < 2 ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    password.length < 8
  ) {
    return NextResponse.json(
      { error: "Enter a valid name, email and password with at least 8 characters." },
      { status: 400 }
    );
  }

  const confirmationUrl = `${request.nextUrl.origin}/auth/confirm`;

  const response = await fetch(
    `${url.replace(/\/$/, "")}/auth/v1/signup?redirect_to=${encodeURIComponent(confirmationUrl)}`,
    {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        data: { full_name: name },
      }),
      cache: "no-store",
    }
  );

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    return NextResponse.json(
      {
        error:
          result.msg ||
          result.message ||
          result.error_description ||
          "We couldn't create your account. Check your details and try again.",
      },
      { status: response.status }
    );
  }

  const confirmationRequired = !result.access_token;

  const next = NextResponse.json({
    ok: true,
    confirmationRequired,
    message: confirmationRequired
      ? "Check your inbox to confirm your email."
      : "Account created.",
  });

  if (result.access_token) {
    next.cookies.set("forma_access_token", result.access_token, cookieOptions);
  }

  if (result.refresh_token) {
    next.cookies.set("forma_refresh_token", result.refresh_token, cookieOptions);
  }

  return next;
}
