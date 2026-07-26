import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { signInVisitor } from '@features/auth/api/auth';
import { Button } from '@shared/components/Button';
import { TextField } from '@shared/components/TextField';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

export function VisitorSignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      await signInVisitor(email.trim(), password);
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
      <Text style={[typography.h2, styles.title]}>Sign In</Text>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        placeholder="you@example.com"
      />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
      {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}
      <Button label="Sign In" onPress={handleSubmit} loading={loading} disabled={!email || !password} />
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
