-- Managers need to see worker names/IDs on permission requests and worker lists.
-- Previously user_profiles only allowed selecting your own row; this adds visibility
-- for managers into their own park's profiles only (never across parks).
create policy "profiles_select_manager_same_park" on user_profiles
  for select using (is_manager() and park_id = current_park_id());
