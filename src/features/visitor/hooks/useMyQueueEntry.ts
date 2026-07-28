import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchMyActiveEntry } from '@features/visitor/api/queue';
import { useSession } from '@contexts/SessionContext';
import { supabase } from '@shared/lib/supabase';

export function useMyQueueEntry(attractionId: string) {
  const { session } = useSession();
  const visitorId = session?.user.id;
  const queryClient = useQueryClient();
  const queryKey = ['my_queue_entry', attractionId, visitorId];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchMyActiveEntry(attractionId, visitorId!),
    enabled: Boolean(visitorId),
  });

  useEffect(() => {
    if (!visitorId) return;

    const channel = supabase
      .channel(`queue-entry-${attractionId}-${visitorId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'queue_entries', filter: `visitor_id=eq.${visitorId}` },
        () => {
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [attractionId, visitorId, queryClient, queryKey]);

  return query;
}
