import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Portfolio is temporarily unavailable." }, { status: 503 });

  const response = await fetch(
    `${url}/rest/v1/portfolio_projects?select=id,slug,title,description,category,technologies,project_date,client_name,cover_path,external_url&published=eq.true&order=project_date.desc.nullslast,created_at.desc`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" }
  );
  if (!response.ok) return NextResponse.json({ error: "Could not load the portfolio." }, { status: 502 });
  return NextResponse.json(await response.json());
}
