import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchMyPermissions } from '@features/worker/api/permissions';
import { useSession } from '@contexts/SessionContext';
import { supabase } from '@shared/lib/supabase';

export function useMyPermissions() {
  const { session } = useSession();
  const workerId = session?.user.id;
  const queryClient = useQueryClient();
  const queryKey = ['worker_permissions', workerId];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchMyPermissions(workerId!),
    enabled: Boolean(workerId),
  });

  useEffect(() => {
    if (!workerId) return;

    const channel = supabase
      .channel(`worker-permissions-${workerId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'worker_attraction_permissions', filter: `worker_id=eq.${workerId}` },
        () => {
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workerId, queryClient, queryKey]);

  return query;
}
