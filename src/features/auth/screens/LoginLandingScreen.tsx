import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { signInManagerTestMode, signInVisitorTestMode, signInWorkerTestMode } from '@features/auth/api/auth';
import { Button } from '@shared/components/Button';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { AuthStackNavigationProp } from '@features/auth/navigation/types';

interface LoginLandingScreenProps {
  navigation: AuthStackNavigationProp<'LoginLanding'>;
}

export function LoginLandingScreen({ navigation }: LoginLandingScreenProps) {
  const [quickSignInLoading, setQuickSignInLoading] = useState<'visitor' | 'worker' | 'manager' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleQuickSignIn(role: 'visitor' | 'worker' | 'manager') {
    setError(null);
    setQuickSignInLoading(role);
    try {
      if (role === 'visitor') await signInVisitorTestMode('Test Visitor');
      if (role === 'worker') await signInWorkerTestMode('W-TEST');
      if (role === 'manager') await signInManagerTestMode('M-TEST');
      // No manual navigation needed — SessionContext picks up the new session
      // and RootNavigator switches to the matching stack automatically.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setQuickSignInLoading(null);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={[typography.h1, styles.title]}>Turn</Text>
        <Text style={[typography.body, styles.subtitle]}>Skip the line. Enjoy the park.</Text>
      </View>

      <View style={styles.primaryActions}>
        <Button label="Continue" onPress={() => navigation.navigate('VisitorSignIn')} />
      </View>

      <View style={styles.staffRow}>
        <Button label="Worker Sign In" variant="ghost" fullWidth={false} onPress={() => navigation.navigate('WorkerSignIn')} />
        <Button label="Manager Sign In" variant="ghost" fullWidth={false} onPress={() => navigation.navigate('ManagerSignIn')} />
      </View>

      <View style={styles.quickAccess}>
        <Text style={[typography.caption, styles.quickAccessLabel]}>Quick test sign-in (skips forms)</Text>
        {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}
        <View style={styles.quickAccessRow}>
          <View style={styles.quickAccessButton}>
            <Button
              label="Visitor"
              variant="secondary"
              onPress={() => handleQuickSignIn('visitor')}
              loading={quickSignInLoading === 'visitor'}
              disabled={quickSignInLoading !== null}
            />
          </View>
          <View style={styles.quickAccessButton}>
            <Button
              label="Worker"
              variant="secondary"
              onPress={() => handleQuickSignIn('worker')}
              loading={quickSignInLoading === 'worker'}
              disabled={quickSignInLoading !== null}
            />
          </View>
          <View style={styles.quickAccessButton}>
            <Button
              label="Manager"
              variant="secondary"
              onPress={() => handleQuickSignIn('manager')}
              loading={quickSignInLoading === 'manager'}
              disabled={quickSignInLoading !== null}
            />
          </View>
        </View>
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
  staffRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAccess: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  quickAccessLabel: {
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  quickAccessRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickAccessButton: {
    flex: 1,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});
