import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@shared/theme/colors';
import { radius, spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, { background: string; text: string }> = {
  primary: { background: colors.primary, text: '#FFFFFF' },
  secondary: { background: colors.surface, text: colors.text },
  danger: { background: colors.danger, text: '#FFFFFF' },
  ghost: { background: 'transparent', text: colors.primary },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = true,
}: ButtonProps) {
  const variantStyle = VARIANT_STYLES[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        { backgroundColor: variantStyle.background, opacity: pressed ? 0.85 : disabled ? 0.5 : 1 },
        variant === 'ghost' && styles.ghostBorder,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.text} />
      ) : (
        <View>
          <Text style={[styles.label, typography.bodyBold, { color: variantStyle.text }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  ghostBorder: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    textAlign: 'center',
  },
});
