import { supabase } from '@shared/lib/supabase';
import type { Database } from '@shared/types/database';

type Permission = Database['public']['Tables']['worker_attraction_permissions']['Row'];

export async function fetchMyPermissions(workerId: string): Promise<Permission[]> {
  const { data, error } = await supabase.from('worker_attraction_permissions').select('*').eq('worker_id', workerId);
  if (error) throw error;
  return data ?? [];
}

export async function requestAccess(attractionId: string, workerId: string, parkId: string): Promise<void> {
  const { error } = await supabase
    .from('worker_attraction_permissions')
    .insert({ worker_id: workerId, attraction_id: attractionId, park_id: parkId });
  if (error) throw error;
}
