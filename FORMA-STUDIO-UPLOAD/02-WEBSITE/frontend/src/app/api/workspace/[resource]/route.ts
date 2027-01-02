import { NextRequest, NextResponse } from "next/server";

type Context = { params: Promise<{ resource: string }> };
const allowed = new Set(["projects", "messages", "templates", "files", "activity", "requests"]);

async function getAuth(request: NextRequest) {
  const access = request.cookies.get("forma_access_token")?.value;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!access || !url || !key) return null;
  const base = url.replace(/\/$/, "");
  const response = await fetch(`${base}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${access}` }, cache: "no-store" }).catch(() => null);
  if (!response?.ok) return null;
  return { access, base, key, user: await response.json() };
}
function requestHeaders(auth: NonNullable<Awaited<ReturnType<typeof getAuth>>>) {
  return { apikey: auth.key, Authorization: `Bearer ${auth.access}`, "Content-Type": "application/json" };
}

export async function GET(request: NextRequest, context: Context) {
  const { resource } = await context.params;
  if (!allowed.has(resource)) return NextResponse.json({ error: "Unknown workspace section." }, { status: 404 });
  const auth = await getAuth(request);
  if (!auth) return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
  const uid = encodeURIComponent(auth.user.id);
  const queries: Record<string, string> = {
    projects: `projects?select=id,title,description,category,status,progress,deadline,created_at,updated_at,builder_config&owner_id=eq.${uid}&order=updated_at.desc&limit=100`,
    messages: `messages?select=id,subject,body,sent_at,read_at,channel&or=(sender_id.eq.${uid},recipient_id.eq.${uid})&order=sent_at.desc&limit=100`,
    templates: "templates?select=id,title,description,category,preview_url,is_public,created_at&is_public=eq.true&order=category.asc,title.asc&limit=100",
    files: "project_files?select=id,project_id,file_name,mime_type,size_bytes,created_at&order=created_at.desc&limit=100",
    activity: `activity_events?select=id,event_type,summary,created_at&user_id=eq.${uid}&order=created_at.desc&limit=100`,
    requests: `project_requests?select=id,title,request_type,status,budget_range,timeline,created_at&user_id=eq.${uid}&order=created_at.desc&limit=100`,
  };
  const projectId = resource === "projects" ? request.nextUrl.searchParams.get("id") : null;
  const query = projectId ? `projects?select=id,title,description,category,status,progress,deadline,created_at,updated_at,builder_config&id=eq.${encodeURIComponent(projectId)}&owner_id=eq.${uid}&limit=1` : queries[resource];
  const response = await fetch(`${auth.base}/rest/v1/${query}`, { headers: requestHeaders(auth), cache: "no-store" });
  if (!response.ok) {
    const upstream = await response.json().catch(() => ({}));
    console.error("FORMA workspace GET failed", resource, response.status, upstream);
    return NextResponse.json({ error: upstream.message || upstream.details || upstream.hint || `Workspace data could not be loaded (${response.status}).` }, { status: response.status >= 400 && response.status < 500 ? response.status : 502 });
  }
  const data = await response.json();
  if (projectId) return data.length ? NextResponse.json(data[0]) : NextResponse.json({ error: "Project not found." }, { status: 404 });
  return NextResponse.json(data);
}
export async function PATCH(request: NextRequest, context: Context) {
  const { resource } = await context.params;
  if (resource !== "projects") return NextResponse.json({ error: "This action is not available for this section." }, { status: 405 });
  const auth = await getAuth(request);
  if (!auth) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (typeof body.id !== "string" || !body.id || !body.builder_config || typeof body.builder_config !== "object" || Array.isArray(body.builder_config)) return NextResponse.json({ error: "Invalid project configuration." }, { status: 400 });
  const encoded = JSON.stringify(body.builder_config);
  if (encoded.length > 200000) return NextResponse.json({ error: "Project configuration is too large." }, { status: 413 });
  const response = await fetch(`${auth.base}/rest/v1/projects?id=eq.${encodeURIComponent(body.id)}&owner_id=eq.${encodeURIComponent(auth.user.id)}`, { method: "PATCH", headers: { ...requestHeaders(auth), Prefer: "return=representation" }, body: JSON.stringify({ builder_config: body.builder_config }), cache: "no-store" });
  if (!response.ok) { const upstream = await response.json().catch(() => ({})); console.error("FORMA builder save failed", response.status, upstream); return NextResponse.json({ error: upstream.message || "Could not save project changes." }, { status: 502 }); }
  const rows = await response.json();
  return rows.length ? NextResponse.json(rows[0]) : NextResponse.json({ error: "Project not found." }, { status: 404 });
}
export async function POST(request: NextRequest, context: Context) {
  const { resource } = await context.params;
  if (!["projects", "templates"].includes(resource)) return NextResponse.json({ error: "This action is not available for this section." }, { status: 405 });
  const auth = await getAuth(request);
  if (!auth) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (resource === "templates") {
    if (typeof body.template_id !== "string") return NextResponse.json({ error: "Invalid template." }, { status: 400 });
    const response = await fetch(`${auth.base}/rest/v1/saved_templates`, { method: "POST", headers: { ...requestHeaders(auth), Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify({ user_id: auth.user.id, template_id: body.template_id }), cache: "no-store" });
    if (!response.ok) return NextResponse.json({ error: "Could not save this template." }, { status: 502 });
    return NextResponse.json({ ok: true });
  }
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 2000) : "";
  const category = typeof body.category === "string" ? body.category.trim().slice(0, 60) : "Website";
  if (title.length < 2) return NextResponse.json({ error: "Project title must contain at least 2 characters." }, { status: 400 });
  const builderConfig = body.builder_config && typeof body.builder_config === "object" && !Array.isArray(body.builder_config) ? body.builder_config : undefined;\n  const projectPayload: Record<string, unknown> = { owner_id: auth.user.id, title, description, category };\n  if (builderConfig && JSON.stringify(builderConfig).length <= 200000) projectPayload.builder_config = builderConfig;\n  const response = await fetch(`${auth.base}/rest/v1/projects`, { method: "POST", headers: { ...requestHeaders(auth), Prefer: "return=representation" }, body: JSON.stringify(projectPayload), cache: "no-store" });
  if (!response.ok) {
    const upstream = await response.json().catch(() => ({}));
    console.error("FORMA project insert failed", response.status, upstream);
    return NextResponse.json({ error: upstream.message || upstream.details || upstream.hint || "The project could not be created." }, { status: 502 });
  }
  return NextResponse.json((await response.json())[0] ?? {}, { status: 201 });
}
export async function DELETE(request: NextRequest, context: Context) {
  const { resource } = await context.params;
  if (resource !== "projects") return NextResponse.json({ error: "This action is not available for this section." }, { status: 405 });
  const auth = await getAuth(request);
  if (!auth) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (typeof body.id !== "string") return NextResponse.json({ error: "Invalid project." }, { status: 400 });
  const response = await fetch(`${auth.base}/rest/v1/projects?id=eq.${encodeURIComponent(body.id)}&owner_id=eq.${encodeURIComponent(auth.user.id)}`, { method: "DELETE", headers: requestHeaders(auth), cache: "no-store" });
  if (!response.ok) return NextResponse.json({ error: "The project could not be deleted." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
