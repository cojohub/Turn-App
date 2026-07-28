import { useMutation, useQueryClient } from '@tanstack/react-query';

import { advanceRound } from '@features/worker/api/attractionControl';

export function useAdvanceRound(attractionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => advanceRound(attractionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue_counts'] });
      queryClient.invalidateQueries({ queryKey: ['activity_log', attractionId] });
    },
  });
}
