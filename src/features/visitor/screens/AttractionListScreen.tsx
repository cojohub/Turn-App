import { StyleSheet, Text, View } from 'react-native';

import { signOut } from '@features/auth/api/auth';
import { useSession } from '@contexts/SessionContext';
import { Button } from '@shared/components/Button';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

// Placeholder for Phase 1 task "Implement core queue system (visitor side)" —
// will become the real attraction list with queue size / wait time and Join Queue actions.
export function AttractionListScreen() {
  const { profile } = useSession();

  return (
    <View style={styles.container}>
      <Text style={[typography.h2, styles.title]}>Attractions</Text>
      <Text style={[typography.body, styles.subtitle]}>Signed in as {profile?.display_name}</Text>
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
