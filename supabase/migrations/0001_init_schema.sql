-- Turn-App Phase 1 schema: multi-tenant foundation + core queue system.
-- Superland is seeded as a row in `parks`, not hardcoded anywhere else.

create extension if not exists pgcrypto;
create extension if not exists pg_cron;

-- ============================================================================
-- Enums
-- ============================================================================

create type user_role as enum ('visitor', 'worker', 'manager');
create type attraction_status as enum ('open', 'closed', 'paused', 'emergency');
create type permission_status as enum ('pending', 'approved', 'rejected');
create type queue_status as enum ('waiting', 'boarded', 'expired', 'left');

-- ============================================================================
-- Tables
-- ============================================================================

create table parks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  branding jsonb not null default '{}',
  -- Local wall-clock closing time, e.g. '20:00' for 8:00 PM. Interpreted in
  -- `timezone` below (an IANA name), so DST shifts (Israel included) are
  -- handled automatically by Postgres's tzdata — no manual UTC conversion.
  closing_time time not null default '20:00',
  timezone text not null default 'UTC',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  park_id uuid not null references parks(id),
  role user_role not null,
  display_name text not null,
  worker_test_id text,
  created_at timestamptz not null default now()
);

create table attractions (
  id uuid primary key default gen_random_uuid(),
  park_id uuid not null references parks(id),
  name text not null,
  capacity_per_round int not null default 10,
  status attraction_status not null default 'open',
  created_at timestamptz not null default now()
);

create table worker_attraction_permissions (
  id uuid primary key default gen_random_uuid(),
  park_id uuid not null references parks(id),
  worker_id uuid not null references user_profiles(id) on delete cascade,
  attraction_id uuid not null references attractions(id) on delete cascade,
  status permission_status not null default 'pending',
  requested_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references user_profiles(id),
  unique (worker_id, attraction_id)
);

create table queue_entries (
  id uuid primary key default gen_random_uuid(),
  park_id uuid not null references parks(id),
  attraction_id uuid not null references attractions(id),
  visitor_id uuid not null references user_profiles(id),
  position int not null,
  boarding_group int,
  status queue_status not null default 'waiting',
  joined_at timestamptz not null default now(),
  boarded_at timestamptz,
  left_at timestamptz
);

create unique index one_active_queue_per_visitor_attraction
  on queue_entries (visitor_id, attraction_id)
  where status = 'waiting';

create table attraction_activity_log (
  id uuid primary key default gen_random_uuid(),
  attraction_id uuid not null references attractions(id),
  actor_id uuid not null references user_profiles(id),
  action text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Helper functions (security definer so they can read user_profiles for RLS
-- checks without recursing into the RLS they help enforce)
-- ============================================================================

create or replace function current_park_id()
returns uuid
language sql stable security definer set search_path = public as $$
  select park_id from user_profiles where id = auth.uid();
$$;

create or replace function is_manager()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from user_profiles where id = auth.uid() and role = 'manager'
  );
$$;

create or replace function is_approved_worker(p_attraction_id uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from worker_attraction_permissions
    where worker_id = auth.uid()
      and attraction_id = p_attraction_id
      and status = 'approved'
  );
$$;

-- Role is set once at profile creation and must never change afterward —
-- otherwise a visitor could self-promote by re-upserting their own row.
create or replace function prevent_role_change()
returns trigger
language plpgsql as $$
begin
  if new.role is distinct from old.role then
    raise exception 'role cannot be changed after profile creation';
  end if;
  return new;
end;
$$;

create trigger user_profiles_prevent_role_change
before update on user_profiles
for each row execute function prevent_role_change();

-- ============================================================================
-- Row Level Security
-- ============================================================================

alter table parks enable row level security;
alter table user_profiles enable row level security;
alter table attractions enable row level security;
alter table worker_attraction_permissions enable row level security;
alter table queue_entries enable row level security;
alter table attraction_activity_log enable row level security;

-- parks: any authenticated user can see active parks (needed before a profile
-- exists yet, e.g. resolving park_id during first sign-up/sign-in).
create policy "parks_select_active" on parks
  for select using (is_active = true);

-- user_profiles: user manages only their own row; role is separately locked
-- down by the trigger above regardless of this policy's simplicity.
create policy "profiles_select_own" on user_profiles
  for select using (id = auth.uid());
create policy "profiles_insert_own" on user_profiles
  for insert with check (id = auth.uid());
create policy "profiles_update_own" on user_profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- attractions: everyone in-park can read; only managers can write.
create policy "attractions_select_in_park" on attractions
  for select using (park_id = current_park_id());
create policy "attractions_manager_write" on attractions
  for all using (park_id = current_park_id() and is_manager())
  with check (park_id = current_park_id() and is_manager());

-- worker_attraction_permissions: worker sees/creates own requests; only
-- managers (same park) can approve/reject.
create policy "wap_select_own_or_manager" on worker_attraction_permissions
  for select using (
    worker_id = auth.uid() or (park_id = current_park_id() and is_manager())
  );
create policy "wap_insert_own" on worker_attraction_permissions
  for insert with check (worker_id = auth.uid() and park_id = current_park_id());
create policy "wap_manager_update" on worker_attraction_permissions
  for update using (park_id = current_park_id() and is_manager())
  with check (park_id = current_park_id() and is_manager());

-- queue_entries: visitor manages own entries; approved workers can read their
-- attraction's queue; managers can read/delete everything in-park.
create policy "queue_select_own_or_privileged" on queue_entries
  for select using (
    visitor_id = auth.uid()
    or (park_id = current_park_id() and is_manager())
    or (park_id = current_park_id() and is_approved_worker(attraction_id))
  );
create policy "queue_insert_own" on queue_entries
  for insert with check (visitor_id = auth.uid() and park_id = current_park_id());
create policy "queue_update_own" on queue_entries
  for update using (visitor_id = auth.uid()) with check (visitor_id = auth.uid());
create policy "queue_manager_delete" on queue_entries
  for delete using (park_id = current_park_id() and is_manager());

-- attraction_activity_log: approved workers log their own actions; managers
-- (same park) can read the log.
create policy "log_insert_approved_worker" on attraction_activity_log
  for insert with check (is_approved_worker(attraction_id));
create policy "log_select_manager" on attraction_activity_log
  for select using (
    exists (
      select 1 from attractions a
      where a.id = attraction_activity_log.attraction_id
        and a.park_id = current_park_id()
        and is_manager()
    )
  );

-- ============================================================================
-- RPCs (security definer: bypass RLS internally, but enforce authorization
-- explicitly in the function body)
-- ============================================================================

create or replace function join_queue(p_attraction_id uuid)
returns queue_entries
language plpgsql security definer set search_path = public as $$
declare
  v_park_id uuid := current_park_id();
  v_position int;
  v_row queue_entries;
begin
  if v_park_id is null then
    raise exception 'no park resolved for current user';
  end if;

  -- Row-lock the attraction to serialize concurrent joins so position counts
  -- can't race between two visitors joining at the same instant.
  perform 1 from attractions where id = p_attraction_id and park_id = v_park_id for update;
  if not found then
    raise exception 'attraction not found in your park';
  end if;

  select count(*) + 1 into v_position
  from queue_entries
  where attraction_id = p_attraction_id and status = 'waiting';

  insert into queue_entries (park_id, attraction_id, visitor_id, position, status)
  values (v_park_id, p_attraction_id, auth.uid(), v_position, 'waiting')
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function advance_round(p_attraction_id uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_capacity int;
  v_next_group int;
begin
  if not (is_approved_worker(p_attraction_id) or is_manager()) then
    raise exception 'not authorized to advance this attraction''s round';
  end if;

  select capacity_per_round into v_capacity from attractions where id = p_attraction_id;
  if v_capacity is null then
    raise exception 'attraction not found';
  end if;

  select coalesce(max(boarding_group), 0) + 1 into v_next_group
  from queue_entries where attraction_id = p_attraction_id;

  update queue_entries
  set status = 'boarded', boarding_group = v_next_group, boarded_at = now()
  where id in (
    select id from queue_entries
    where attraction_id = p_attraction_id and status = 'waiting'
    order by position asc
    limit v_capacity
  );

  insert into attraction_activity_log (attraction_id, actor_id, action, metadata)
  values (p_attraction_id, auth.uid(), 'advance_round', jsonb_build_object('boarding_group', v_next_group));
end;
$$;

create or replace function delete_all_queues()
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_park_id uuid := current_park_id();
begin
  if not is_manager() then
    raise exception 'only managers can delete all queues';
  end if;

  delete from queue_entries where park_id = v_park_id;

  insert into attraction_activity_log (attraction_id, actor_id, action, metadata)
  select id, auth.uid(), 'queues_deleted', '{}'::jsonb
  from attractions where park_id = v_park_id;
end;
$$;

-- Daily close-time reset: queues do NOT carry over to the next day. Runs every
-- 15 minutes; idempotent (no-op once nothing is left 'waiting' past close).
create or replace function expire_closed_park_queues()
returns void
language plpgsql security definer set search_path = public as $$
begin
  update queue_entries qe
  set status = 'expired'
  from parks p
  where qe.park_id = p.id
    and qe.status = 'waiting'
    and (now() at time zone p.timezone)::time >= p.closing_time;
end;
$$;

select cron.schedule(
  'expire-closed-park-queues',
  '*/15 * * * *',
  $$select expire_closed_park_queues();$$
);

-- ============================================================================
-- Seed data: Superland (the only park in Phase 1)
-- ============================================================================

with new_park as (
  insert into parks (slug, name, closing_time, timezone)
  values ('superland', 'Superland', '20:00', 'Asia/Jerusalem')
  returning id
)
insert into attractions (park_id, name, capacity_per_round)
select new_park.id, seed.name, seed.capacity
from new_park, (values
  ('Roller Coaster', 16),
  ('Ferris Wheel', 24),
  ('Haunted House', 12),
  ('Bumper Cars', 20),
  ('Log Flume', 18)
) as seed(name, capacity);
