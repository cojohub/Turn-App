import { useQuery } from '@tanstack/react-query';

import { fetchPark } from '@shared/api/parks';
import { useSession } from '@contexts/SessionContext';

export function usePark() {
  const { profile } = useSession();

  return useQuery({
    queryKey: ['park', profile?.park_id],
    queryFn: () => fetchPark(profile!.park_id),
    enabled: Boolean(profile?.park_id),
  });
}
