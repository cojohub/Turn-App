import { StyleSheet, View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';

import { useLeaveQueue } from '@features/visitor/hooks/useLeaveQueue';
import { useMyQueueEntry } from '@features/visitor/hooks/useMyQueueEntry';
import { usePark } from '@features/visitor/hooks/usePark';
import { TicketCard } from '@features/visitor/components/TicketCard';
import { Button } from '@shared/components/Button';
import { ErrorState } from '@shared/components/ErrorState';
import { LoadingState } from '@shared/components/LoadingState';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import type { AttractionsStackNavigationProp, AttractionsStackParamList } from '@features/visitor/navigation/types';

interface QueueTicketScreenProps {
  route: RouteProp<AttractionsStackParamList, 'QueueTicket'>;
  navigation: AttractionsStackNavigationProp<'QueueTicket'>;
}

export function QueueTicketScreen({ route, navigation }: QueueTicketScreenProps) {
  const { attractionId, attractionName } = route.params;
  const entryQuery = useMyQueueEntry(attractionId);
  const parkQuery = usePark();
  const leaveQueueMutation = useLeaveQueue(attractionId);

  if (entryQuery.isLoading || parkQuery.isLoading) {
    return <LoadingState message="Loading your ticket…" />;
  }

  if (entryQuery.isError || parkQuery.isError || !parkQuery.data) {
    return <ErrorState message="Couldn't load your ticket." onRetry={() => entryQuery.refetch()} />;
  }

  if (!entryQuery.data) {
    return <ErrorState message="You're not in this queue anymore." onRetry={() => navigation.goBack()} />;
  }

  async function handleLeaveQueue() {
    await leaveQueueMutation.mutateAsync(entryQuery.data!.id);
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <TicketCard
        attractionName={attractionName}
        entry={entryQuery.data}
        closingTime={parkQuery.data.closing_time}
        timezone={parkQuery.data.timezone}
      />
      <View style={styles.leaveButton}>
        <Button
          label="Leave Queue"
          variant="danger"
          onPress={handleLeaveQueue}
          loading={leaveQueueMutation.isPending}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  leaveButton: {
    marginTop: spacing.lg,
  },
});
