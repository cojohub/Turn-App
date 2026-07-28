import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchActivityLog } from '@features/worker/api/attractionControl';
import { supabase } from '@shared/lib/supabase';

export function useActivityLog(attractionId: string) {
  const queryClient = useQueryClient();
  const queryKey = ['activity_log', attractionId];

  const query = useQuery({ queryKey, queryFn: () => fetchActivityLog(attractionId) });

  useEffect(() => {
    const channel = supabase
      .channel(`activity-log-${attractionId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'attraction_activity_log', filter: `attraction_id=eq.${attractionId}` },
        () => {
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [attractionId, queryClient, queryKey]);

  return query;
}
