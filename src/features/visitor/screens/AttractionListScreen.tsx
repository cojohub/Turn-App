import { FlatList, StyleSheet, Text, View } from 'react-native';

import { signOut } from '@features/auth/api/auth';
import { AttractionCard } from '@features/visitor/components/AttractionCard';
import { TurnNotificationCard } from '@features/visitor/components/TurnNotificationCard';
import { useJoinQueue } from '@features/visitor/hooks/useJoinQueue';
import { useMyActiveEntries } from '@features/visitor/hooks/useMyActiveEntries';
import { usePark } from '@features/visitor/hooks/usePark';
import { Button } from '@shared/components/Button';
import { ErrorState } from '@shared/components/ErrorState';
import { LoadingState } from '@shared/components/LoadingState';
import { useAttractionsWithQueueCounts } from '@shared/hooks/useAttractionsWithQueueCounts';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { AttractionsStackNavigationProp } from '@features/visitor/navigation/types';

interface AttractionListScreenProps {
  navigation: AttractionsStackNavigationProp<'AttractionList'>;
}

export function AttractionListScreen({ navigation }: AttractionListScreenProps) {
  const attractionsState = useAttractionsWithQueueCounts();
  const activeEntriesQuery = useMyActiveEntries();
  const parkQuery = usePark();
  const joinQueueMutation = useJoinQueue();

  if (attractionsState.isLoading || activeEntriesQuery.isLoading || parkQuery.isLoading) {
    return <LoadingState message="Loading attractions…" />;
  }

  if (attractionsState.isError || activeEntriesQuery.isError || !parkQuery.data) {
    return <ErrorState message="Couldn't load attractions." onRetry={attractionsState.refetch} />;
  }

  const entriesByAttraction = new Map((activeEntriesQuery.data ?? []).map((entry) => [entry.attraction_id, entry]));
  const boardedEntries = (activeEntriesQuery.data ?? []).filter((entry) => entry.status === 'boarded');

  function goToTicket(attractionId: string, attractionName: string) {
    navigation.navigate('QueueTicket', { attractionId, attractionName });
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={attractionsState.attractions}
      keyExtractor={(attraction) => attraction.id}
      ListHeaderComponent={
        <>
          {boardedEntries.map((entry) => {
            const attraction = attractionsState.attractions.find((a) => a.id === entry.attraction_id);
            if (!attraction) return null;
            return (
              <View key={entry.id} style={styles.notification}>
                <TurnNotificationCard
                  attractionName={attraction.name}
                  boardingGroup={entry.boarding_group}
                  closingTime={parkQuery.data.closing_time}
                  timezone={parkQuery.data.timezone}
                  onViewTicket={() => goToTicket(attraction.id, attraction.name)}
                />
              </View>
            );
          })}
          <Text style={[typography.h2, styles.title]}>Attractions</Text>
        </>
      }
      renderItem={({ item }) => (
        <AttractionCard
          name={item.name}
          waitingCount={item.waitingCount}
          myEntry={entriesByAttraction.get(item.id)}
          onJoin={() => joinQueueMutation.mutate(item.id)}
          onViewTicket={() => goToTicket(item.id, item.name)}
          joining={joinQueueMutation.isPending && joinQueueMutation.variables === item.id}
        />
      )}
      ListFooterComponent={
        <View style={styles.signOut}>
          <Button label="Sign Out" variant="secondary" onPress={() => signOut()} />
        </View>
      }
    />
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
  title: {
    marginBottom: spacing.md,
  },
  notification: {
    marginBottom: spacing.md,
  },
  signOut: {
    marginTop: spacing.lg,
  },
});
