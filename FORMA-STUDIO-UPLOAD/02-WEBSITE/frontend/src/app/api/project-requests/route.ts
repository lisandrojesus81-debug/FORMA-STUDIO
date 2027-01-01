import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const access = request.cookies.get("forma_access_token")?.value;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!access || !url || !key) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const authResponse = await fetch(`${url.replace(/\/$/, "")}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${access}` }, cache: "no-store" });
  if (!authResponse.ok) return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
  const user = await authResponse.json();
  const body = await request.json().catch(() => ({}));
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 5000) : "";
  const kinds = new Set(["website","branding","video","marketing","other"]);
  const request_type = kinds.has(body.request_type) ? body.request_type : "website";
  if (title.length < 3 || description.length < 10) return NextResponse.json({ error: "Add a project name and a description of at least 10 characters." }, { status: 400 });
  const cleanList = (value: unknown, max = 20) => Array.isArray(value) ? value.filter((x: unknown): x is string => typeof x === "string").slice(0,max).map((x: string)=>x.slice(0,120)) : [];
  const referenceInput = typeof body.reference_urls === "string" ? body.reference_urls.trim() : "";
  const reference_urls = referenceInput ? referenceInput.split(/[\s,]+/).filter((x: string)=>/^https?:\/\//i.test(x)).slice(0,10) : [];
  const payload = {
    user_id: user.id, request_type, title, business_name: typeof body.business_name === "string" ? body.business_name.slice(0,140) : "",
    description, goals: typeof body.goals === "string" ? body.goals.slice(0,2000) : "",
    audience: typeof body.audience === "string" ? body.audience.slice(0,1200) : "",
    style_preferences: typeof body.style_preferences === "string" ? body.style_preferences.slice(0,1000) : "",
    pages: cleanList(body.pages), features: cleanList(body.features), budget_range: typeof body.budget_range === "string" ? body.budget_range.slice(0,80) : "",
    timeline: typeof body.timeline === "string" ? body.timeline.slice(0,80) : "", reference_urls
  };
  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/project_requests`, {
    method: "POST", headers: { apikey: key, Authorization: `Bearer ${access}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify(payload), cache: "no-store"
  });
  if (!response.ok) return NextResponse.json({ error: "FORMA could not save your brief right now. Please try again." }, { status: 502 });
  return NextResponse.json((await response.json())[0] ?? { ok: true }, { status: 201 });
}
