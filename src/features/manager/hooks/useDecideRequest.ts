import { useMutation, useQueryClient } from '@tanstack/react-query';

import { decideRequest } from '@features/manager/api/manager';
import { useSession } from '@contexts/SessionContext';
import type { Database } from '@shared/types/database';

type PermissionStatus = Database['public']['Tables']['worker_attraction_permissions']['Row']['status'];

export function useDecideRequest() {
  const { session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ requestId, status }: { requestId: string; status: PermissionStatus }) =>
      decideRequest(requestId, status, session!.user.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['manager_permission_requests'] });
      queryClient.invalidateQueries({ queryKey: ['worker_permissions'] });
    },
  });
}
