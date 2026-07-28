import { FlatList, StyleSheet, View } from 'react-native';

import { signOut } from '@features/auth/api/auth';
import { WorkerAttractionCard } from '@features/worker/components/WorkerAttractionCard';
import { useMyPermissions } from '@features/worker/hooks/useMyPermissions';
import { useRequestAccess } from '@features/worker/hooks/useRequestAccess';
import { Button } from '@shared/components/Button';
import { ErrorState } from '@shared/components/ErrorState';
import { LoadingState } from '@shared/components/LoadingState';
import { useAttractionsWithQueueCounts } from '@shared/hooks/useAttractionsWithQueueCounts';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import type { WorkerStackNavigationProp } from '@features/worker/navigation/types';

interface WorkerAttractionListScreenProps {
  navigation: WorkerStackNavigationProp<'WorkerAttractionList'>;
}

export function WorkerAttractionListScreen({ navigation }: WorkerAttractionListScreenProps) {
  const attractionsState = useAttractionsWithQueueCounts();
  const permissionsQuery = useMyPermissions();
  const requestAccessMutation = useRequestAccess();

  if (attractionsState.isLoading || permissionsQuery.isLoading) {
    return <LoadingState message="Loading attractions…" />;
  }

  if (attractionsState.isError || permissionsQuery.isError) {
    return <ErrorState message="Couldn't load attractions." onRetry={attractionsState.refetch} />;
  }

  const permissionByAttraction = new Map((permissionsQuery.data ?? []).map((p) => [p.attraction_id, p.status]));

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={attractionsState.attractions}
      keyExtractor={(attraction) => attraction.id}
      renderItem={({ item }) => (
        <WorkerAttractionCard
          name={item.name}
          waitingCount={item.waitingCount}
          permissionStatus={permissionByAttraction.get(item.id)}
          onRequestAccess={() => requestAccessMutation.mutate(item.id)}
          onManage={() => navigation.navigate('AttractionManage', { attractionId: item.id })}
          requesting={requestAccessMutation.isPending && requestAccessMutation.variables === item.id}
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
  signOut: {
    marginTop: spacing.lg,
  },
});
