import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { signInManagerTestMode } from '@features/auth/api/auth';
import { Button } from '@shared/components/Button';
import { TextField } from '@shared/components/TextField';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

export function ManagerSignInScreen() {
  const [managerId, setManagerId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      await signInManagerTestMode(managerId.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={[typography.h2, styles.title]}>Manager Sign In</Text>
      <Text style={[typography.caption, styles.note]}>Testing mode: any Manager ID and password are accepted.</Text>
      <TextField label="Manager ID" value={managerId} onChangeText={setManagerId} placeholder="e.g. M-07" />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
      {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}
      <Button label="Sign In" onPress={handleSubmit} loading={loading} disabled={!managerId || !password} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  title: {
    marginBottom: spacing.xs,
  },
  note: {
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
});
