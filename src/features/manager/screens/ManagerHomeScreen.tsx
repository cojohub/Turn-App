import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { signOut } from '@features/auth/api/auth';
import { PermissionRequestCard } from '@features/manager/components/PermissionRequestCard';
import { QueueOverviewRow } from '@features/manager/components/QueueOverviewRow';
import { useDecideRequest } from '@features/manager/hooks/useDecideRequest';
import { useDeleteAllQueues } from '@features/manager/hooks/useDeleteAllQueues';
import { usePendingRequests } from '@features/manager/hooks/usePendingRequests';
import { Button } from '@shared/components/Button';
import { Card } from '@shared/components/Card';
import { ConfirmDialog } from '@shared/components/ConfirmDialog';
import { ErrorState } from '@shared/components/ErrorState';
import { LoadingState } from '@shared/components/LoadingState';
import { useAttractionsWithQueueCounts } from '@shared/hooks/useAttractionsWithQueueCounts';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

export function ManagerHomeScreen() {
  const requestsQuery = usePendingRequests();
  const attractionsState = useAttractionsWithQueueCounts();
  const decideRequestMutation = useDecideRequest();
  const deleteAllQueuesMutation = useDeleteAllQueues();
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);

  if (requestsQuery.isLoading || attractionsState.isLoading) {
    return <LoadingState message="Loading dashboard…" />;
  }

  if (requestsQuery.isError || attractionsState.isError) {
    return <ErrorState message="Couldn't load dashboard." onRetry={() => requestsQuery.refetch()} />;
  }

  async function handleDeleteAllQueues() {
    await deleteAllQueuesMutation.mutateAsync();
    setConfirmDeleteVisible(false);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Text style={[typography.h3, styles.cardTitle]}>Worker Requests</Text>
        {(requestsQuery.data ?? []).length === 0 ? (
          <Text style={[typography.caption, styles.empty]}>No pending requests.</Text>
        ) : (
          (requestsQuery.data ?? []).map((request) => (
            <PermissionRequestCard
              key={request.id}
              request={request}
              onApprove={() => decideRequestMutation.mutate({ requestId: request.id, status: 'approved' })}
              onReject={() => decideRequestMutation.mutate({ requestId: request.id, status: 'rejected' })}
              deciding={decideRequestMutation.isPending && decideRequestMutation.variables?.requestId === request.id}
            />
          ))
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={[typography.h3, styles.cardTitle]}>Queue Overview</Text>
        {attractionsState.attractions.map((attraction) => (
          <QueueOverviewRow key={attraction.id} name={attraction.name} waitingCount={attraction.waitingCount} />
        ))}
      </Card>

      <Card style={styles.card}>
        <Text style={[typography.h3, styles.cardTitle]}>Danger Zone</Text>
        <Button label="Delete All Queues" variant="danger" onPress={() => setConfirmDeleteVisible(true)} />
      </Card>

      <View style={styles.signOut}>
        <Button label="Sign Out" variant="secondary" onPress={() => signOut()} />
      </View>

      <ConfirmDialog
        visible={confirmDeleteVisible}
        title="Delete All Queues?"
        message="This removes every active queue entry in the park. This cannot be undone."
        confirmLabel="Delete All"
        destructive
        loading={deleteAllQueuesMutation.isPending}
        onConfirm={handleDeleteAllQueues}
        onCancel={() => setConfirmDeleteVisible(false)}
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
  empty: {
    color: colors.textMuted,
  },
  signOut: {
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
});
