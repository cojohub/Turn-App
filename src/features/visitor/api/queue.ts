import { supabase } from '@shared/lib/supabase';
import type { Database } from '@shared/types/database';

type QueueEntry = Database['public']['Tables']['queue_entries']['Row'];

// 'boarded' entries are included (not just 'waiting') so the ticket screen keeps
// showing the turn-arrived state after Advance Round, until the visitor leaves.
export async function fetchMyActiveEntry(attractionId: string, visitorId: string): Promise<QueueEntry | null> {
  const { data, error } = await supabase
    .from('queue_entries')
    .select('*')
    .eq('attraction_id', attractionId)
    .eq('visitor_id', visitorId)
    .in('status', ['waiting', 'boarded'])
    .order('joined_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchMyActiveEntries(visitorId: string): Promise<QueueEntry[]> {
  const { data, error } = await supabase
    .from('queue_entries')
    .select('*')
    .eq('visitor_id', visitorId)
    .in('status', ['waiting', 'boarded']);
  if (error) throw error;
  return data ?? [];
}

export async function joinQueue(attractionId: string): Promise<QueueEntry> {
  const { data, error } = await supabase.rpc('join_queue', { p_attraction_id: attractionId });
  if (error) throw error;
  return data;
}

export async function leaveQueue(entryId: string): Promise<void> {
  const { error } = await supabase
    .from('queue_entries')
    .update({ status: 'left', left_at: new Date().toISOString() })
    .eq('id', entryId);
  if (error) throw error;
}
