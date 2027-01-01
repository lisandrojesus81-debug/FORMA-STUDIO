import { cookies } from "next/headers";

export type FormaUser = { id: string; email?: string; user_metadata?: { full_name?: string } };

export async function getFormaUser(): Promise<FormaUser | null> {
  const token = (await cookies()).get("forma_access_token")?.value;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!token || !url || !key) return null;
  try {
    const response = await fetch(`${url.replace(/\/$/, "")}/auth/v1/user`, {
      headers: { apikey: key, Authorization: `Bearer ${token}` }, cache: "no-store",
    });
    if (!response.ok) return null;
    return await response.json() as FormaUser;
  } catch { return null; }
}
