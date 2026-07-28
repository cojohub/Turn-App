import { useMutation, useQueryClient } from '@tanstack/react-query';

import { leaveQueue } from '@features/visitor/api/queue';

export function useLeaveQueue(attractionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (entryId: string) => leaveQueue(entryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my_queue_entry', attractionId] });
      queryClient.invalidateQueries({ queryKey: ['queue_counts'] });
    },
  });
}
