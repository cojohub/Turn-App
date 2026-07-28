import { supabase } from '@shared/lib/supabase';
import type { Database } from '@shared/types/database';

type Attraction = Database['public']['Tables']['attractions']['Row'];

export async function fetchAttractions(): Promise<Attraction[]> {
  const { data, error } = await supabase.from('attractions').select('*').order('name');
  if (error) throw error;
  return data ?? [];
}

export async function fetchAttraction(attractionId: string): Promise<Attraction> {
  const { data, error } = await supabase.from('attractions').select('*').eq('id', attractionId).single();
  if (error) throw error;
  return data;
}

// Aggregate-only per-attraction waiting counts (RLS on queue_entries hides other
// visitors' rows individually, but everyone in-park can see this aggregate).
export async function fetchQueueCounts(): Promise<Record<string, number>> {
  const { data, error } = await supabase.rpc('attraction_queue_counts');
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((row) => [row.attraction_id, Number(row.waiting_count)]));
}
