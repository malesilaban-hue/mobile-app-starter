create table public.owner_access (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now()
);
create unique index owner_access_email_lower_uidx on public.owner_access (lower(email));
insert into public.owner_access (email) values ('admin@pandatechs.co.ke');
alter table public.owner_access enable row level security;
grant select on public.owner_access to authenticated;
create policy "owner can read own access" on public.owner_access
  for select to authenticated
  using (lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), '')));

create table public.ventures (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 120),
  sector text not null default 'General' check (length(btrim(sector)) between 1 and 80),
  base_currency text not null default 'KES' check (base_currency ~ '^[A-Z]{3}$'),
  timezone text not null default 'Africa/Nairobi',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index ventures_name_lower_uidx on public.ventures (lower(name));
create index ventures_created_by_idx on public.ventures (created_by);
alter table public.ventures enable row level security;
grant select, insert on public.ventures to authenticated;
create policy "owner can read and add ventures" on public.ventures
  for all to authenticated
  using (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  ))
  with check (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  ));

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  venture_id uuid references public.ventures(id) on delete set null,
  name text not null check (length(btrim(name)) between 1 and 120),
  category text not null default 'Other' check (length(btrim(category)) between 1 and 80),
  summary text not null default '' check (length(summary) <= 500),
  connection_status text not null default 'not_configured' check (connection_status in ('not_configured', 'pending', 'connected', 'degraded')),
  health_status text not null default 'unknown' check (health_status in ('unknown', 'healthy', 'warning', 'critical', 'maintenance')),
  last_verified_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index applications_name_lower_uidx on public.applications (lower(name));
create index applications_venture_id_idx on public.applications (venture_id);
create index applications_created_by_idx on public.applications (created_by);
alter table public.applications enable row level security;
grant select, insert on public.applications to authenticated;
create policy "owner can read and add applications" on public.applications
  for all to authenticated
  using (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  ))
  with check (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  ));

create table public.portfolio_activity (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('venture', 'application')),
  entity_id uuid not null,
  entity_name text not null,
  action text not null check (action in ('created', 'updated')),
  actor_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index portfolio_activity_created_at_idx on public.portfolio_activity (created_at desc, id desc);
create index portfolio_activity_actor_user_id_idx on public.portfolio_activity (actor_user_id);
alter table public.portfolio_activity enable row level security;
grant select on public.portfolio_activity to authenticated;
create policy "owner can read portfolio activity" on public.portfolio_activity
  for select to authenticated
  using (exists (
    select 1 from public.owner_access oa
    where lower(oa.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  ));

create function public.touch_panda_one_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
create trigger ventures_touch_updated_at before update on public.ventures
  for each row execute function public.touch_panda_one_updated_at();
create trigger applications_touch_updated_at before update on public.applications
  for each row execute function public.touch_panda_one_updated_at();

create function public.record_panda_one_portfolio_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.portfolio_activity (entity_type, entity_id, entity_name, action, actor_user_id)
  values (
    case when tg_table_name = 'ventures' then 'venture' else 'application' end,
    new.id,
    new.name,
    case when tg_op = 'INSERT' then 'created' else 'updated' end,
    auth.uid()
  );
  return new;
end;
$$;
revoke all on function public.record_panda_one_portfolio_activity() from public, anon, authenticated;
create trigger ventures_activity after insert or update on public.ventures
  for each row execute function public.record_panda_one_portfolio_activity();
create trigger applications_activity after insert or update on public.applications
  for each row execute function public.record_panda_one_portfolio_activity();

insert into public.ventures (name, sector) values
  ('Panda Techs Enterprises', 'Technology'),
  ('Abancool', 'General');
insert into public.applications (venture_id, name, category, summary) values
  ((select id from public.ventures where lower(name) = lower('Panda Techs Enterprises')), 'Sapien / Sapiens POS', 'Point of sale', 'Multi-tenant POS portfolio for restaurants, pharmacies, agrovets, hardware, liquor, bars, groceries, salons and barbershops.'),
  ((select id from public.ventures where lower(name) = lower('Panda Techs Enterprises')), 'BrathaMatu', 'Restaurant operations', 'Orders, kitchen, floor, delivery, inventory and restaurant operations.'),
  ((select id from public.ventures where lower(name) = lower('Panda Techs Enterprises')), 'Panda Defence Forces', 'Security operations', 'Security operations using DETECT, DEFEND, CONTAIN, PRESERVE and RECOVER.'),
  ((select id from public.ventures where lower(name) = lower('Panda Techs Enterprises')), 'KHWWC', 'Cooperative services', 'Membership, contributions, penalties and cooperative financial reporting.'),
  ((select id from public.ventures where lower(name) = lower('Panda Techs Enterprises')), 'House Hunting System', 'Property services', 'Listings, landlords, tenants, agents, bookings and enquiries.');