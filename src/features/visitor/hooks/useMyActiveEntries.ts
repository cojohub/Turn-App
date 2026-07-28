import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchMyActiveEntries } from '@features/visitor/api/queue';
import { useSession } from '@contexts/SessionContext';
import { supabase } from '@shared/lib/supabase';

export function useMyActiveEntries() {
  const { session } = useSession();
  const visitorId = session?.user.id;
  const queryClient = useQueryClient();
  const queryKey = ['my_active_entries', visitorId];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchMyActiveEntries(visitorId!),
    enabled: Boolean(visitorId),
  });

  useEffect(() => {
    if (!visitorId) return;

    const channel = supabase
      .channel(`my-active-entries-${visitorId}`)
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
  }, [visitorId, queryClient, queryKey]);

  return query;
}
