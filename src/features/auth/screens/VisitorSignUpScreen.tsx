import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { signUpVisitor } from '@features/auth/api/auth';
import { Button } from '@shared/components/Button';
import { TextField } from '@shared/components/TextField';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

export function VisitorSignUpScreen() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      await signUpVisitor(email.trim(), password, displayName.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={[typography.h2, styles.title]}>Create Account</Text>
      <TextField label="Name" value={displayName} onChangeText={setDisplayName} placeholder="Your name" />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        placeholder="you@example.com"
      />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
      {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}
      <Button
        label="Create Account"
        onPress={handleSubmit}
        loading={loading}
        disabled={!email || !password || !displayName}
      />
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
