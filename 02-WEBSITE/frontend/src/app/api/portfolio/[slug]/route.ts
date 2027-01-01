import { NextResponse } from "next/server";

type Context = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: Context) {
  const { slug } = await params;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Portfolio is temporarily unavailable." }, { status: 503 });

  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const base = `${url}/rest/v1/portfolio_projects?select=id,slug,title,description,category,technologies,project_date,client_name,cover_path,external_url&published=eq.true&slug=eq.${encodeURIComponent(slug)}&limit=1`;
  const response = await fetch(base, { headers, cache: "no-store" });
  if (!response.ok) return NextResponse.json({ error: "Could not load this project." }, { status: 502 });
  const projects = await response.json();
  if (!projects[0]) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const imagesResponse = await fetch(`${url}/rest/v1/portfolio_images?select=id,path,alt,position&portfolio_id=eq.${projects[0].id}&order=position.asc`, { headers, cache: "no-store" });
  const images = imagesResponse.ok ? await imagesResponse.json() : [];
  return NextResponse.json({ ...projects[0], images });
}
