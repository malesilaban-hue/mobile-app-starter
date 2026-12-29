create view public.portfolio_overview with (security_invoker = on) as
select
  (select count(*) from public.ventures)::int as venture_count,
  count(*)::int as application_count,
  (count(*) filter (where a.health_status = 'unknown'))::int as health_unknown,
  (count(*) filter (where a.health_status = 'healthy'))::int as health_healthy,
  (count(*) filter (where a.health_status = 'warning'))::int as health_warning,
  (count(*) filter (where a.health_status = 'critical'))::int as health_critical,
  (count(*) filter (where a.health_status = 'maintenance'))::int as health_maintenance,
  (count(*) filter (where a.connection_status = 'connected'))::int as connection_connected,
  (count(*) filter (where a.connection_status = 'pending'))::int as connection_pending,
  (count(*) filter (where a.connection_status = 'degraded'))::int as connection_degraded,
  (count(*) filter (where a.connection_status = 'not_configured'))::int as connection_not_configured
from public.applications a;
grant select on public.portfolio_overview to authenticated;
grant all on public.portfolio_overview to service_role;

create or replace function public.delete_own_panda_one_account()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  caller_email text := lower(coalesce(((select auth.jwt()) ->> 'email'), ''));
begin
  if caller_id is null then
    raise exception 'Not authorized to delete this PANDA ONE account';
  end if;

  if caller_email <> '' and exists (
    select 1 from public.owner_access oa where lower(oa.email) = caller_email
  ) then
    delete from public.portfolio_activity where true;
    delete from public.applications where true;
    delete from public.ventures where true;
    delete from public.owner_access where lower(email) = caller_email;
  end if;

  delete from auth.users where id = caller_id;
  return true;
end;
$$;
revoke all on function public.delete_own_panda_one_account() from public, anon;
grant execute on function public.delete_own_panda_one_account() to authenticated;