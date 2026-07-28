import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@shared/components/Button';
import { Card } from '@shared/components/Card';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { Database } from '@shared/types/database';

type PermissionStatus = Database['public']['Tables']['worker_attraction_permissions']['Row']['status'];

interface WorkerAttractionCardProps {
  name: string;
  waitingCount: number;
  permissionStatus: PermissionStatus | undefined;
  onRequestAccess: () => void;
  onManage: () => void;
  requesting: boolean;
}

export function WorkerAttractionCard({
  name,
  waitingCount,
  permissionStatus,
  onRequestAccess,
  onManage,
  requesting,
}: WorkerAttractionCardProps) {
  return (
    <Card style={styles.card}>
      <Text style={[typography.h3, styles.name]}>{name}</Text>
      <Text style={[typography.body, styles.waiting]}>
        {waitingCount} {waitingCount === 1 ? 'person' : 'people'} waiting
      </Text>

      {permissionStatus === 'approved' ? (
        <Button label="Manage Attraction" onPress={onManage} />
      ) : permissionStatus === 'pending' ? (
        <Text style={[typography.bodyBold, styles.pending]}>Request pending approval</Text>
      ) : permissionStatus === 'rejected' ? (
        <Text style={[typography.bodyBold, styles.rejected]}>Access request denied</Text>
      ) : (
        <Button label="Request Access" variant="secondary" onPress={onRequestAccess} loading={requesting} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  name: {
    marginBottom: spacing.xs,
  },
  waiting: {
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  pending: {
    color: colors.warning,
  },
  rejected: {
    color: colors.danger,
  },
});
