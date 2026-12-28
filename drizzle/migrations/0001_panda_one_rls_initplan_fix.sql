drop policy "owner can read own access" on public.owner_access;
create policy "owner can read own access" on public.owner_access
  for select to authenticated
  using (lower(email) = lower(coalesce(((select auth.jwt()) ->> 'email'), '')));

drop policy "owner can read and add ventures" on public.ventures;
create policy "owner can read and add ventures" on public.ventures
  for all to authenticated
  using (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  ))
  with check (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  ));

drop policy "owner can read and add applications" on public.applications;
create policy "owner can read and add applications" on public.applications
  for all to authenticated
  using (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  ))
  with check (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  ));

drop policy "owner can read portfolio activity" on public.portfolio_activity;
create policy "owner can read portfolio activity" on public.portfolio_activity
  for select to authenticated
  using (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  ));