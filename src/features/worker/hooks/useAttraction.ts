import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchAttraction } from '@shared/api/attractions';
import { supabase } from '@shared/lib/supabase';

export function useAttraction(attractionId: string) {
  const queryClient = useQueryClient();
  const queryKey = ['attraction', attractionId];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchAttraction(attractionId),
  });

  useEffect(() => {
    const channel = supabase
      .channel(`attraction-${attractionId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'attractions', filter: `id=eq.${attractionId}` },
        () => {
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'queue_entries', filter: `attraction_id=eq.${attractionId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ['queue_counts'] });
          queryClient.invalidateQueries({ queryKey: ['activity_log', attractionId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [attractionId, queryClient, queryKey]);

  return query;
}
