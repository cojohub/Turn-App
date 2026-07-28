import { supabase } from '@shared/lib/supabase';
import type { Database } from '@shared/types/database';

type Permission = Database['public']['Tables']['worker_attraction_permissions']['Row'];
type PermissionStatus = Permission['status'];

export interface PermissionRequestView extends Permission {
  workerName: string;
  workerTestId: string | null;
  attractionName: string;
}

// Joined client-side (not via PostgREST embedding) to sidestep FK-embedding ambiguity —
// worker_attraction_permissions has two FKs into user_profiles (worker_id, decided_by).
export async function fetchPendingRequests(): Promise<PermissionRequestView[]> {
  const { data: requests, error } = await supabase
    .from('worker_attraction_permissions')
    .select('*')
    .eq('status', 'pending')
    .order('requested_at', { ascending: true });
  if (error) throw error;
  if (!requests || requests.length === 0) return [];

  const workerIds = [...new Set(requests.map((r) => r.worker_id))];
  const attractionIds = [...new Set(requests.map((r) => r.attraction_id))];

  const [{ data: workers, error: workersError }, { data: attractions, error: attractionsError }] = await Promise.all([
    supabase.from('user_profiles').select('id, display_name, worker_test_id').in('id', workerIds),
    supabase.from('attractions').select('id, name').in('id', attractionIds),
  ]);
  if (workersError) throw workersError;
  if (attractionsError) throw attractionsError;

  const workerMap = new Map((workers ?? []).map((w) => [w.id, w]));
  const attractionMap = new Map((attractions ?? []).map((a) => [a.id, a]));

  return requests.map((request) => ({
    ...request,
    workerName: workerMap.get(request.worker_id)?.display_name ?? 'Unknown worker',
    workerTestId: workerMap.get(request.worker_id)?.worker_test_id ?? null,
    attractionName: attractionMap.get(request.attraction_id)?.name ?? 'Unknown attraction',
  }));
}

export async function decideRequest(requestId: string, status: PermissionStatus, managerId: string): Promise<void> {
  const { error } = await supabase
    .from('worker_attraction_permissions')
    .update({ status, decided_at: new Date().toISOString(), decided_by: managerId })
    .eq('id', requestId);
  if (error) throw error;
}

export async function deleteAllQueues(): Promise<void> {
  const { error } = await supabase.rpc('delete_all_queues');
  if (error) throw error;
}
