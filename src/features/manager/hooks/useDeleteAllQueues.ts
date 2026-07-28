import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteAllQueues } from '@features/manager/api/manager';

export function useDeleteAllQueues() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAllQueues,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue_counts'] });
      queryClient.invalidateQueries({ queryKey: ['my_active_entries'] });
      queryClient.invalidateQueries({ queryKey: ['my_queue_entry'] });
    },
  });
}
