create function public.delete_own_panda_one_account()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  caller_email text := lower(coalesce(((select auth.jwt()) ->> 'email'), ''));
begin
  if caller_id is null or caller_email = '' or not exists (
    select 1 from public.owner_access oa where lower(oa.email) = caller_email
  ) then
    raise exception 'Not authorized to delete this PANDA ONE account';
  end if;

  delete from public.portfolio_activity;
  delete from public.applications;
  delete from public.ventures;
  delete from public.owner_access where lower(email) = caller_email;
  delete from auth.users where id = caller_id;
  return true;
end;
$$;
revoke all on function public.delete_own_panda_one_account() from public, anon, authenticated;
grant execute on function public.delete_own_panda_one_account() to authenticated;