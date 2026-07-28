import { supabase } from '@shared/lib/supabase';
import type { Database } from '@shared/types/database';

type ActivityLog = Database['public']['Tables']['attraction_activity_log']['Row'];
type RideControlField = 'access_gate_open' | 'safety_bars_locked' | 'emergency_mode' | 'clearance_confirmed';

export async function setRideControl(attractionId: string, field: RideControlField, value: boolean): Promise<void> {
  const { error } = await supabase.rpc('set_ride_control', {
    p_attraction_id: attractionId,
    p_field: field,
    p_value: value,
  });
  if (error) throw error;
}

export async function advanceRound(attractionId: string): Promise<void> {
  const { error } = await supabase.rpc('advance_round', { p_attraction_id: attractionId });
  if (error) throw error;
}

export async function fetchActivityLog(attractionId: string): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('attraction_activity_log')
    .select('*')
    .eq('attraction_id', attractionId)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data ?? [];
}
