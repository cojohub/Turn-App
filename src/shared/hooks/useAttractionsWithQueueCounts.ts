import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchAttractions, fetchQueueCounts } from '@shared/api/attractions';
import { supabase } from '@shared/lib/supabase';

// Shared by visitor, worker, and manager screens — they all need the attraction list
// with live queue sizes, just render/act on it differently per role.
export function useAttractionsWithQueueCounts() {
  const queryClient = useQueryClient();

  const attractionsQuery = useQuery({ queryKey: ['attractions'], queryFn: fetchAttractions });
  const queueCountsQuery = useQuery({ queryKey: ['queue_counts'], queryFn: fetchQueueCounts });

  useEffect(() => {
    const channel = supabase
      .channel('attraction-list-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue_entries' }, () => {
        queryClient.invalidateQueries({ queryKey: ['queue_counts'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attractions' }, () => {
        queryClient.invalidateQueries({ queryKey: ['attractions'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const attractions = (attractionsQuery.data ?? []).map((attraction) => ({
    ...attraction,
    waitingCount: queueCountsQuery.data?.[attraction.id] ?? 0,
  }));

  return {
    attractions,
    isLoading: attractionsQuery.isLoading || queueCountsQuery.isLoading,
    isError: attractionsQuery.isError || queueCountsQuery.isError,
    refetch: () => {
      attractionsQuery.refetch();
      queueCountsQuery.refetch();
    },
  };
}
