-- Run this migration in the Supabase SQL editor or your PostgreSQL migration runner.
create extension if not exists pgcrypto;

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) not null check (char_length(trim(name)) >= 2),
  email varchar(254) not null,
  service varchar(120) not null,
  message text not null check (char_length(trim(message)) >= 20),
  status varchar(40) not null default 'received'
    check (status in ('received', 'notified', 'saved_notification_pending')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_submissions_created_at_idx
  on public.contact_submissions (created_at desc);
create index if not exists contact_submissions_status_idx
  on public.contact_submissions (status);

-- Keep the table private. The server uses the service-role key and never exposes it to browsers.
alter table public.contact_submissions enable row level security;

create or replace function public.set_contact_submission_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists contact_submissions_updated_at on public.contact_submissions;
create trigger contact_submissions_updated_at
before update on public.contact_submissions
for each row execute function public.set_contact_submission_updated_at();
