-- Run after 001-003. Safe to run more than once.
begin;
insert into public.profiles (id, full_name)
  select id, coalesce(raw_user_meta_data ->> 'full_name','') from auth.users on conflict (id) do nothing;
alter table public.profiles add column if not exists preferences jsonb not null default '{}';
grant update (preferences) on public.profiles to authenticated;

alter table public.projects add column if not exists deadline date;
alter table public.projects drop constraint if exists projects_status_check;
update public.projects set status = case status when 'draft' then 'pending' when 'active' then 'in_progress' when 'review' then 'in_review' when 'archived' then 'cancelled' else status end;
alter table public.projects alter column status set default 'pending';
alter table public.projects add constraint projects_status_check check (status in ('pending','in_progress','in_review','completed','cancelled'));

create or replace function public.can_access_forma_project(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projects where id = p and owner_id = auth.uid())
      or exists (select 1 from public.project_members where project_id = p and user_id = auth.uid());
$$;

-- Messages only inside a shared project, and only read_at can change.
drop policy if exists "Users can send messages as themselves" on public.messages;
create policy "Users can send messages as themselves" on public.messages for insert to authenticated with check (
  sender_id = auth.uid() and public.can_access_forma_project(project_id) and (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = recipient_id)
    or exists (select 1 from public.project_members m where m.project_id = messages.project_id and m.user_id = recipient_id)));
revoke update on public.messages from authenticated;
grant update (read_at) on public.messages to authenticated;

-- Public portfolio, separate from private projects. Only administrators write.
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, description text not null default '',
  category text not null check (category in ('Websites','Branding','Graphic Design','Video & Content','Digital Strategy')),
  technologies text[] not null default '{}', project_date date,
  client_name text, cover_path text, external_url text check (external_url ~ '^https://'),
  published boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.portfolio_images (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolio_projects on delete cascade,
  path text not null, alt text not null default '', position int not null default 0
);
create index if not exists portfolio_published_idx on public.portfolio_projects (project_date desc) where published;
create index if not exists portfolio_images_idx on public.portfolio_images (portfolio_id, position);
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_images enable row level security;
drop policy if exists "Published projects are public" on public.portfolio_projects;
create policy "Published projects are public" on public.portfolio_projects for select using (published);
drop policy if exists "Published images are public" on public.portfolio_images;
create policy "Published images are public" on public.portfolio_images for select
  using (exists (select 1 from public.portfolio_projects p where p.id = portfolio_id and p.published));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars','avatars',true,2097152,array['image/jpeg','image/png','image/webp']),
  ('portfolio','portfolio',true,8388608,array['image/jpeg','image/png','image/webp']),
  ('project-files','project-files',false,20971520,array['image/jpeg','image/png','image/webp','application/pdf','application/zip','video/mp4'])
on conflict (id) do nothing;
drop policy if exists "Own avatar" on storage.objects;
create policy "Own avatar" on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
-- project-files paths: <project id>/<file name>
drop policy if exists "Read project files" on storage.objects;
create policy "Read project files" on storage.objects for select to authenticated
  using (bucket_id = 'project-files' and exists (select 1 from public.projects p where p.id::text = (storage.foldername(name))[1] and public.can_access_forma_project(p.id)));
drop policy if exists "Upload project files" on storage.objects;
create policy "Upload project files" on storage.objects for insert to authenticated
  with check (bucket_id = 'project-files' and exists (select 1 from public.projects p where p.id::text = (storage.foldername(name))[1] and public.can_access_forma_project(p.id)));
commit;
