import { StyleSheet, Text, View } from 'react-native';

import { signOut } from '@features/auth/api/auth';
import { useSession } from '@contexts/SessionContext';
import { Button } from '@shared/components/Button';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

// Placeholder for Phase 1 tasks "Build worker permission request flow" and
// "Build attraction management UI for workers" — will list attractions with
// queue size / wait time and a Request Access action.
export function WorkerAttractionListScreen() {
  const { profile } = useSession();

  return (
    <View style={styles.container}>
      <Text style={[typography.h2, styles.title]}>Attractions</Text>
      <Text style={[typography.body, styles.subtitle]}>Worker: {profile?.display_name}</Text>
      <View style={styles.signOut}>
        <Button label="Sign Out" variant="secondary" onPress={() => signOut()} />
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
  title: {
    marginTop: spacing.lg,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  signOut: {
    marginTop: 'auto',
    marginBottom: spacing.lg,
  },
});
