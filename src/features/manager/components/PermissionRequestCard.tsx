import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@shared/components/Button';
import { Card } from '@shared/components/Card';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { PermissionRequestView } from '@features/manager/api/manager';

interface PermissionRequestCardProps {
  request: PermissionRequestView;
  onApprove: () => void;
  onReject: () => void;
  deciding: boolean;
}

export function PermissionRequestCard({ request, onApprove, onReject, deciding }: PermissionRequestCardProps) {
  return (
    <Card style={styles.card}>
      <Text style={[typography.bodyBold, styles.attraction]}>{request.attractionName}</Text>
      <Text style={[typography.body, styles.worker]}>
        {request.workerName}
        {request.workerTestId ? ` (${request.workerTestId})` : ''}
      </Text>
      <Text style={[typography.caption, styles.time]}>
        Requested {new Date(request.requested_at).toLocaleString()}
      </Text>
      <View style={styles.actions}>
        <View style={styles.actionButton}>
          <Button label="Reject" variant="danger" onPress={onReject} disabled={deciding} />
        </View>
        <View style={styles.actionButton}>
          <Button label="Approve" onPress={onApprove} disabled={deciding} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  attraction: {
    marginBottom: spacing.xs,
  },
  worker: {
    color: colors.text,
  },
  time: {
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
});
