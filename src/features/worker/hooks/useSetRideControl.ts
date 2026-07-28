import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setRideControl } from '@features/worker/api/attractionControl';

type RideControlField = 'access_gate_open' | 'safety_bars_locked' | 'emergency_mode' | 'clearance_confirmed';

export function useSetRideControl(attractionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ field, value }: { field: RideControlField; value: boolean }) =>
      setRideControl(attractionId, field, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attraction', attractionId] });
      queryClient.invalidateQueries({ queryKey: ['activity_log', attractionId] });
    },
  });
}
