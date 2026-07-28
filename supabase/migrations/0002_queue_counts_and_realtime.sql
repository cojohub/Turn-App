-- Aggregate-only queue counts, safe for any in-park authenticated user (including
-- visitors) to call — RLS on queue_entries itself only lets a visitor see their own
-- rows, but everyone needs to see per-attraction queue sizes on the attraction list.
create or replace function attraction_queue_counts()
returns table(attraction_id uuid, waiting_count bigint)
language sql stable security definer set search_path = public as $$
  select attraction_id, count(*) as waiting_count
  from queue_entries
  where park_id = current_park_id() and status = 'waiting'
  group by attraction_id;
$$;

-- Enable Realtime so clients get live updates without polling.
alter publication supabase_realtime add table queue_entries;
alter publication supabase_realtime add table worker_attraction_permissions;
alter publication supabase_realtime add table attractions;
