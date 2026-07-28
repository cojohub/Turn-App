import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { signInVisitorTestMode } from '@features/auth/api/auth';
import { Button } from '@shared/components/Button';
import { TextField } from '@shared/components/TextField';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

// Test-mode: just a name, no email/password. Real visitor accounts come later.
export function VisitorSignInScreen() {
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      await signInVisitorTestMode(displayName.trim());
      // No manual navigation needed — SessionContext picks up the new session
      // and RootNavigator switches to the Visitor stack automatically.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={[typography.h2, styles.title]}>Welcome</Text>
      <TextField label="Name" value={displayName} onChangeText={setDisplayName} placeholder="Your name" />
      {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}
      <Button label="Continue" onPress={handleSubmit} loading={loading} disabled={!displayName} />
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
    marginBottom: spacing.lg,
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
});
