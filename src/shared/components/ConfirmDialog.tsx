import { Modal, StyleSheet, Text, View } from 'react-native';

import { Button } from '@shared/components/Button';
import { colors } from '@shared/theme/colors';
import { radius, spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={[typography.h3, styles.title]}>{title}</Text>
          {message ? <Text style={[typography.body, styles.message]}>{message}</Text> : null}
          <View style={styles.actions}>
            <View style={styles.actionSpacer}>
              <Button label={cancelLabel} variant="ghost" onPress={onCancel} disabled={loading} />
            </View>
            <View style={styles.actionSpacer}>
              <Button
                label={confirmLabel}
                variant={destructive ? 'danger' : 'primary'}
                onPress={onConfirm}
                loading={loading}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  dialog: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  title: {
    marginBottom: spacing.sm,
  },
  message: {
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  actionSpacer: {
    minWidth: 120,
  },
});
