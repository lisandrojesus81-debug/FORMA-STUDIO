-- FORMA Workspace schema
-- Run this migration in Supabase SQL Editor after creating a project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  account_tier text not null default 'free' check (account_tier in ('free','client')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'Personal',
  status text not null default 'draft' check (status in ('draft','active','review','completed','archived')),
  progress smallint not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'client' check (role in ('owner','client','collaborator')),
  created_at timestamptz not null default now(),
  primary key (project_id,user_id)
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'General',
  preview_url text,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_templates (
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid not null references public.templates(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id,template_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete set null,
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  subject text not null default '',
  body text not null,
  channel text not null default 'workspace' check (channel in ('workspace','email')),
  sent_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  uploaded_by uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  event_type text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.email_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  provider_id text,
  direction text not null check (direction in ('sent','received')),
  subject text not null default '',
  status text not null default 'queued' check (status in ('queued','sent','delivered','failed','received')),
  created_at timestamptz not null default now()
);

create index if not exists projects_owner_id_idx on public.projects(owner_id);
create index if not exists project_members_user_id_idx on public.project_members(user_id);
create index if not exists messages_recipient_sent_idx on public.messages(recipient_id,sent_at desc);
create index if not exists activity_user_created_idx on public.activity_events(user_id,created_at desc);
create index if not exists email_events_user_created_idx on public.email_events(user_id,created_at desc);

-- Automatically create a free profile for each newly registered account.
create or replace function public.handle_new_forma_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name',''));
  return new;
end;
$$;

drop trigger if exists on_forma_user_created on auth.users;
create trigger on_forma_user_created after insert on auth.users
for each row execute procedure public.handle_new_forma_user();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.templates enable row level security;
alter table public.saved_templates enable row level security;
alter table public.messages enable row level security;
alter table public.project_files enable row level security;
alter table public.activity_events enable row level security;
alter table public.email_events enable row level security;

create policy "Users can read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Users can update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Account tier is controlled by FORMA administration, never by the account owner.
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;

create policy "Project owners and members can read projects" on public.projects for select to authenticated
using (owner_id = (select auth.uid()) or exists (select 1 from public.project_members pm where pm.project_id = id and pm.user_id = (select auth.uid())));
create policy "Users can create own projects" on public.projects for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Owners can update own projects" on public.projects for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Owners can delete own projects" on public.projects for delete to authenticated using (owner_id = (select auth.uid()));

create policy "Users can read their memberships" on public.project_members for select to authenticated using (user_id = (select auth.uid()));
create or replace function public.is_forma_project_owner(project_uuid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projects p where p.id = project_uuid and p.owner_id = (select auth.uid()));
$$;

create policy "Project owners can manage memberships" on public.project_members for all to authenticated
using (public.is_forma_project_owner(project_id))
with check (public.is_forma_project_owner(project_id));

create policy "Users can read public or own templates" on public.templates for select to authenticated
using (is_public = true or owner_id = (select auth.uid()));
create policy "Users can save own templates" on public.templates for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Users manage their saved templates" on public.saved_templates for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "Users can read their messages" on public.messages for select to authenticated
using (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));
create policy "Users can send messages as themselves" on public.messages for insert to authenticated
with check (sender_id = (select auth.uid()));
create policy "Recipients can mark messages read" on public.messages for update to authenticated
using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));

create policy "Project members can read files" on public.project_files for select to authenticated
using (exists (select 1 from public.projects p where p.id = project_id and (p.owner_id = (select auth.uid()) or exists (select 1 from public.project_members pm where pm.project_id = p.id and pm.user_id = (select auth.uid())))));
create policy "Project members can upload files" on public.project_files for insert to authenticated
with check (uploaded_by = (select auth.uid()) and exists (select 1 from public.projects p where p.id = project_id and (p.owner_id = (select auth.uid()) or exists (select 1 from public.project_members pm where pm.project_id = p.id and pm.user_id = (select auth.uid())))));

create policy "Users can read own activity" on public.activity_events for select to authenticated using (user_id = (select auth.uid()));
create policy "Users can read own email history" on public.email_events for select to authenticated using (user_id = (select auth.uid()));
