import { NextRequest, NextResponse } from "next/server";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: NextRequest) {
  const access = request.cookies.get("forma_access_token")?.value;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!access || !url || !key) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const base = url.replace(/\/$/, "");
  const auth = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: key, Authorization: `Bearer ${access}` }, cache: "no-store",
  }).catch(() => null);
  if (!auth?.ok) return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  const user = await auth.json();

  const form = await request.formData();
  const file = form.get("avatar");
  if (!(file instanceof File) || !allowedTypes.has(file.type)) return NextResponse.json({ error: "Choose a JPG, PNG or WebP image." }, { status: 400 });
  if (file.size > 2 * 1024 * 1024) return NextResponse.json({ error: "Your profile image must be 2 MB or smaller." }, { status: 400 });

  const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
  const objectPath = `${user.id}/avatar-${Date.now()}.${extension}`;
  const upload = await fetch(`${base}/storage/v1/object/avatars/${objectPath}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${access}`, "Content-Type": file.type, "x-upsert": "true" },
    body: new Uint8Array(await file.arrayBuffer()),
    cache: "no-store",
  });
  if (!upload.ok) return NextResponse.json({ error: "The image could not be uploaded. Check the avatars storage bucket." }, { status: 502 });

  const avatarUrl = `${base}/storage/v1/object/public/avatars/${objectPath}`;
  const update = await fetch(`${base}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}`, {
    method: "PATCH",
    headers: { apikey: key, Authorization: `Bearer ${access}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ avatar_url: avatarUrl, updated_at: new Date().toISOString() }),
    cache: "no-store",
  });
  if (!update.ok) return NextResponse.json({ error: "Image uploaded, but your profile could not be updated." }, { status: 502 });
  await fetch(`${base}/auth/v1/user`, {
    method: "PUT",
    headers: { apikey: key, Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
    body: JSON.stringify({ data: { avatar_url: avatarUrl } }), cache: "no-store",
  }).catch(() => null);
  return NextResponse.json({ avatar_url: avatarUrl, ok: true });
}
