-- Persistent state for the worker-facing ride control switches (Access Gate, Safety
-- Bars, Emergency Mode, Clearance Status). attraction_activity_log stays the audit
-- trail; these columns are the current state clients render and subscribe to.
alter table attractions
  add column access_gate_open boolean not null default false,
  add column safety_bars_locked boolean not null default true,
  add column emergency_mode boolean not null default false,
  add column clearance_confirmed boolean not null default false;

-- Approved workers (their attraction only) and managers can flip these switches.
-- A safe allowlisted RPC instead of direct table UPDATE, since attractions_manager_write
-- restricts general attraction writes to managers — workers get this narrow slice only.
create or replace function set_ride_control(p_attraction_id uuid, p_field text, p_value boolean)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (is_approved_worker(p_attraction_id) or is_manager()) then
    raise exception 'not authorized to control this attraction';
  end if;

  if p_field = 'access_gate_open' then
    update attractions set access_gate_open = p_value where id = p_attraction_id;
  elsif p_field = 'safety_bars_locked' then
    update attractions set safety_bars_locked = p_value where id = p_attraction_id;
  elsif p_field = 'emergency_mode' then
    update attractions
    set emergency_mode = p_value,
        status = case when p_value then 'emergency'::attraction_status else 'open'::attraction_status end
    where id = p_attraction_id;
  elsif p_field = 'clearance_confirmed' then
    update attractions set clearance_confirmed = p_value where id = p_attraction_id;
  else
    raise exception 'unknown control field: %', p_field;
  end if;

  insert into attraction_activity_log (attraction_id, actor_id, action, metadata)
  values (p_attraction_id, auth.uid(), 'ride_control_' || p_field, jsonb_build_object('value', p_value));
end;
$$;
