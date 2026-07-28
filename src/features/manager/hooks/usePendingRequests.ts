import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchPendingRequests } from '@features/manager/api/manager';
import { supabase } from '@shared/lib/supabase';

export function usePendingRequests() {
  const queryClient = useQueryClient();
  const queryKey = ['manager_permission_requests'];

  const query = useQuery({ queryKey, queryFn: fetchPendingRequests });

  useEffect(() => {
    const channel = supabase
      .channel('manager-permission-requests')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'worker_attraction_permissions' }, () => {
        queryClient.invalidateQueries({ queryKey });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, queryKey]);

  return query;
}
