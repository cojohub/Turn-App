import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@shared/components/Button';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { AuthStackNavigationProp } from '@features/auth/navigation/types';

interface LoginLandingScreenProps {
  navigation: AuthStackNavigationProp<'LoginLanding'>;
}

export function LoginLandingScreen({ navigation }: LoginLandingScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={[typography.h1, styles.title]}>Turn</Text>
        <Text style={[typography.body, styles.subtitle]}>Skip the line. Enjoy the park.</Text>
      </View>

      <View style={styles.primaryActions}>
        <Button label="Sign In" onPress={() => navigation.navigate('VisitorSignIn')} />
        <View style={styles.spacer} />
        <Button
          label="Create Account"
          variant="secondary"
          onPress={() => navigation.navigate('VisitorSignUp')}
        />
      </View>

      <View style={styles.staffRow}>
        <Button label="Worker Sign In" variant="ghost" fullWidth={false} onPress={() => navigation.navigate('WorkerSignIn')} />
        <Button label="Manager Sign In" variant="ghost" fullWidth={false} onPress={() => navigation.navigate('ManagerSignIn')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  hero: {
    marginTop: spacing.xxl,
    alignItems: 'center',
  },
  title: {
    color: colors.primary,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  primaryActions: {
    marginBottom: spacing.xl,
  },
  spacer: {
    height: spacing.md,
  },
  staffRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
