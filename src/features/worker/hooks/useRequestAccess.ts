import { useMutation, useQueryClient } from '@tanstack/react-query';

import { requestAccess } from '@features/worker/api/permissions';
import { useSession } from '@contexts/SessionContext';

export function useRequestAccess() {
  const { session, profile } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (attractionId: string) => requestAccess(attractionId, session!.user.id, profile!.park_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worker_permissions'] });
      queryClient.invalidateQueries({ queryKey: ['manager_permission_requests'] });
    },
  });
}
