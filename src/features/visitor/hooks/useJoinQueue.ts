import { useMutation, useQueryClient } from '@tanstack/react-query';

import { joinQueue } from '@features/visitor/api/queue';

export function useJoinQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (attractionId: string) => joinQueue(attractionId),
    onSuccess: (_data, attractionId) => {
      queryClient.invalidateQueries({ queryKey: ['my_queue_entry', attractionId] });
      queryClient.invalidateQueries({ queryKey: ['my_active_entries'] });
      queryClient.invalidateQueries({ queryKey: ['queue_counts'] });
    },
  });
}
