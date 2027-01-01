import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const access = request.cookies.get("forma_access_token")?.value;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!access || !url || !key) return NextResponse.json({ user: null }, { status: 200 });

  const base = url.replace(/\/$/, "");
  const auth = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: key, Authorization: `Bearer ${access}` }, cache: "no-store",
  }).catch(() => null);
  if (!auth?.ok) return NextResponse.json({ user: null }, { status: 200 });
  const user = await auth.json();
  let profile: Record<string, unknown> = {};
  const profileResponse = await fetch(
    `${base}/rest/v1/profiles?select=full_name,avatar_url,account_tier&id=eq.${encodeURIComponent(user.id)}&limit=1`,
    { headers: { apikey: key, Authorization: `Bearer ${access}` }, cache: "no-store" },
  ).catch(() => null);
  if (profileResponse?.ok) profile = (await profileResponse.json().catch(() => []))[0] ?? {};
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      full_name: profile.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "FORMA member",
      avatar_url: profile.avatar_url || user.user_metadata?.avatar_url || null,
      account_tier: profile.account_tier || "free",
    },
  });
}
