import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getFormaUser } from "@/lib/auth";

const lists: Record<string, string> = {
  projects: "projects?select=id,title,description,status,progress&order=created_at.desc",
  messages: "messages?select=id,subject,body,sent_at&order=sent_at.desc",
  templates: "templates?select=id,title,description,category&order=created_at.desc",
  files: "project_files?select=id,file_name,created_at&order=created_at.desc",
  activity: "activity_events?select=id,summary,created_at&order=created_at.desc",
};
const statuses = ["pending", "in_progress", "in_review", "completed", "cancelled"];
type Ctx = { params: Promise<{ resource: string }> };
const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

// Uses the visitor's own token, so row level security decides what is visible.
async function db(path: string, init: RequestInit = {}) {
  const token = (await cookies()).get("forma_access_token")?.value;
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, { ...init, cache: "no-store",
    headers: { apikey: process.env.SUPABASE_ANON_KEY!, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation" } });
  if (!r.ok) { console.error("workspace", r.status, (await r.text()).slice(0, 300)); return fail(502, "That didn't work. Please try again."); }
  const rows = await r.json();
  if (init.method && !rows.length) return fail(404, "Project not found.");
  return NextResponse.json(rows);
}
async function handle(req: NextRequest, { params }: Ctx) {
  const { resource } = await params;
  const user = await getFormaUser();
  if (!user) return fail(401, "Please sign in again.");
  if (req.method === "GET") return Object.hasOwn(lists, resource) ? db(lists[resource] + "&limit=100") : fail(404, "Not found.");
  if (resource !== "projects") return fail(405, "Not allowed.");
  const b = await req.json().catch(() => ({}));
  if (req.method === "POST") {
    const title = String(b.title ?? "").trim(), description = String(b.description ?? "").trim();
    if (title.length < 2 || title.length > 120 || description.length > 2000) return fail(400, "Give the project a title of 2 to 120 characters.");
    return db("projects", { method: "POST", body: JSON.stringify({ title, description, owner_id: user.id }) });
  }
  if (!/^[0-9a-f-]{36}$/i.test(String(b.id))) return fail(400, "Invalid project.");
  if (req.method === "DELETE") return db(`projects?id=eq.${b.id}`, { method: "DELETE" });
  if (!statuses.includes(b.status)) return fail(400, "Invalid status.");
  return db(`projects?id=eq.${b.id}`, { method: "PATCH", body: JSON.stringify({ status: b.status, updated_at: new Date().toISOString() }) });
}
export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
