-- FORMA Visual Builder project configuration
-- Safe, additive schema change. Project access remains governed by existing RLS policies.
alter table public.projects
  add column if not exists builder_config jsonb not null
  default '{"version":1,"theme":{"background":"#F3F0E9","foreground":"#20211D","accent":"#B88A65","font":"Inter"},"sections":[]}'::jsonb;

grant select, update on table public.projects to authenticated;
