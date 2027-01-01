-- FORMA project request intake and starter template catalogue
create table if not exists public.project_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  request_type text not null default 'website' check (request_type in ('website','branding','video','marketing','other')),
  title text not null check (char_length(trim(title)) between 3 and 140),
  business_name text not null default '',
  description text not null,
  goals text not null default '',
  audience text not null default '',
  style_preferences text not null default '',
  pages text[] not null default '{}',
  features text[] not null default '{}',
  budget_range text not null default '',
  timeline text not null default '',
  reference_urls text[] not null default '{}',
  status text not null default 'submitted' check (status in ('submitted','reviewing','proposal_sent','accepted','in_progress','completed','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists project_requests_user_created_idx on public.project_requests(user_id, created_at desc);
alter table public.project_requests enable row level security;
drop policy if exists "Users can read own project requests" on public.project_requests;
create policy "Users can read own project requests" on public.project_requests for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users can submit own project requests" on public.project_requests;
create policy "Users can submit own project requests" on public.project_requests for insert to authenticated with check (user_id = (select auth.uid()));
grant select, insert on public.project_requests to authenticated;
grant select on public.templates to authenticated;
grant select, insert, delete on public.saved_templates to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
insert into public.templates (title, description, category, is_public)
select v.title, v.description, v.category, true
from (values
 ('Studio Portfolio','A refined portfolio for designers, photographers and independent creatives.','Portfolio'),
 ('Business Website','A clear multi-page website for a growing service business.','Business'),
 ('Online Store','A product-led storefront with collections, product pages and conversion-focused structure.','E-commerce'),
 ('Landing Page','A focused campaign page built around one offer and one clear action.','Landing page'),
 ('Personal Brand','A home for your expertise, services, story and selected work.','Personal brand'),
 ('Restaurant & Hospitality','A welcoming website for menus, bookings, location and story.','Hospitality'),
 ('SaaS Product','A product website with feature storytelling, pricing and onboarding paths.','Technology'),
 ('Creative Agency','A premium agency website with services, case studies and enquiry flow.','Agency')
) as v(title,description,category)
where not exists (select 1 from public.templates t where t.title = v.title and t.is_public = true);
