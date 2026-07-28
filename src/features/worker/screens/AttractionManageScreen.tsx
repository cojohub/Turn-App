import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';

import { ActivityLogList } from '@features/worker/components/ActivityLogList';
import { RideControlSwitch } from '@features/worker/components/RideControlSwitch';
import { useActivityLog } from '@features/worker/hooks/useActivityLog';
import { useAdvanceRound } from '@features/worker/hooks/useAdvanceRound';
import { useAttraction } from '@features/worker/hooks/useAttraction';
import { useMyPermissions } from '@features/worker/hooks/useMyPermissions';
import { useSetRideControl } from '@features/worker/hooks/useSetRideControl';
import { useSession } from '@contexts/SessionContext';
import { Button } from '@shared/components/Button';
import { Card } from '@shared/components/Card';
import { ConfirmDialog } from '@shared/components/ConfirmDialog';
import { ErrorState } from '@shared/components/ErrorState';
import { LoadingState } from '@shared/components/LoadingState';
import { useAttractionsWithQueueCounts } from '@shared/hooks/useAttractionsWithQueueCounts';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { WorkerStackParamList } from '@features/worker/navigation/types';

interface AttractionManageScreenProps {
  route: RouteProp<WorkerStackParamList, 'AttractionManage'>;
}

export function AttractionManageScreen({ route }: AttractionManageScreenProps) {
  const { attractionId } = route.params;
  const { profile } = useSession();
  const attractionQuery = useAttraction(attractionId);
  const permissionsQuery = useMyPermissions();
  const activityLogQuery = useActivityLog(attractionId);
  const { attractions } = useAttractionsWithQueueCounts();
  const setRideControlMutation = useSetRideControl(attractionId);
  const advanceRoundMutation = useAdvanceRound(attractionId);
  const [confirmAdvanceVisible, setConfirmAdvanceVisible] = useState(false);

  const isApproved =
    profile?.role === 'manager' ||
    permissionsQuery.data?.some((p) => p.attraction_id === attractionId && p.status === 'approved');

  if (attractionQuery.isLoading || permissionsQuery.isLoading) {
    return <LoadingState message="Loading attraction…" />;
  }

  if (!isApproved) {
    return <ErrorState message="You don't have access to manage this attraction." />;
  }

  if (attractionQuery.isError || !attractionQuery.data) {
    return <ErrorState message="Couldn't load this attraction." onRetry={() => attractionQuery.refetch()} />;
  }

  const attraction = attractionQuery.data;
  const waitingCount = attractions.find((a) => a.id === attractionId)?.waitingCount ?? 0;

  async function handleAdvanceRound() {
    await advanceRoundMutation.mutateAsync();
    setConfirmAdvanceVisible(false);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Text style={[typography.h3, styles.cardTitle]}>Attraction Info</Text>
        <Text style={[typography.h2, styles.attractionName]}>{attraction.name}</Text>
        <Text style={[typography.body, styles.info]}>Capacity per round: {attraction.capacity_per_round}</Text>
        <Text style={[typography.body, styles.info]}>Status: {attraction.status}</Text>
      </Card>

      <Card style={styles.card}>
        <Text style={[typography.h3, styles.cardTitle]}>Queue Info</Text>
        <Text style={[typography.h1, styles.waitingCount]}>{waitingCount}</Text>
        <Text style={[typography.body, styles.info]}>visitors currently waiting</Text>
      </Card>

      <Card style={styles.card}>
        <Text style={[typography.h3, styles.cardTitle]}>Ride Controls</Text>
        <RideControlSwitch
          label="Access Gate"
          value={attraction.access_gate_open}
          onValueChange={(value) => setRideControlMutation.mutate({ field: 'access_gate_open', value })}
        />
        <RideControlSwitch
          label="Safety Bars Locked"
          value={attraction.safety_bars_locked}
          onValueChange={(value) => setRideControlMutation.mutate({ field: 'safety_bars_locked', value })}
        />
        <RideControlSwitch
          label="Emergency Mode"
          value={attraction.emergency_mode}
          danger
          onValueChange={(value) => setRideControlMutation.mutate({ field: 'emergency_mode', value })}
        />
        <RideControlSwitch
          label="Clearance Confirmed"
          value={attraction.clearance_confirmed}
          onValueChange={(value) => setRideControlMutation.mutate({ field: 'clearance_confirmed', value })}
        />
      </Card>

      <Card style={styles.card}>
        <Text style={[typography.h3, styles.cardTitle]}>Main Action</Text>
        <Button label="Advance Round" onPress={() => setConfirmAdvanceVisible(true)} />
      </Card>

      <Card style={styles.card}>
        <Text style={[typography.h3, styles.cardTitle]}>Activity Log</Text>
        <ActivityLogList entries={activityLogQuery.data ?? []} />
      </Card>

      <ConfirmDialog
        visible={confirmAdvanceVisible}
        title="Advance Round?"
        message={`This boards the next ${attraction.capacity_per_round} waiting visitors.`}
        confirmLabel="Advance"
        loading={advanceRoundMutation.isPending}
        onConfirm={handleAdvanceRound}
        onCancel={() => setConfirmAdvanceVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardTitle: {
    marginBottom: spacing.md,
    color: colors.textMuted,
  },
  attractionName: {
    marginBottom: spacing.sm,
  },
  info: {
    color: colors.text,
  },
  waitingCount: {
    color: colors.primary,
  },
});
