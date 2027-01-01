create or replace function public.log_forma_project()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.activity_events (user_id, project_id, event_type, summary)
  values (new.owner_id, new.id, lower(tg_op),
    case when tg_op = 'INSERT' then 'Created ' || new.title else new.title || ' is now ' || new.status end);
  return new;
end;
$$;
drop trigger if exists forma_project_activity on public.projects;
create trigger forma_project_activity after insert or update of status on public.projects
for each row execute function public.log_forma_project();
