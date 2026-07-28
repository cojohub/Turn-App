import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@shared/components/Card';
import { ExpiryCountdown } from '@features/visitor/components/ExpiryCountdown';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { Database } from '@shared/types/database';

type QueueEntry = Database['public']['Tables']['queue_entries']['Row'];

interface TicketCardProps {
  attractionName: string;
  entry: QueueEntry;
  closingTime: string;
  timezone: string;
}

export function TicketCard({ attractionName, entry, closingTime, timezone }: TicketCardProps) {
  const isBoarded = entry.status === 'boarded';

  return (
    <Card>
      <Text style={[typography.h3, styles.attractionName]}>{attractionName}</Text>

      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={[typography.caption, styles.fieldLabel]}>Queue Position</Text>
          <Text style={[typography.h2, styles.fieldValue]}>{isBoarded ? '—' : `#${entry.position}`}</Text>
        </View>
        <View style={styles.field}>
          <Text style={[typography.caption, styles.fieldLabel]}>Status</Text>
          <Text style={[typography.h3, isBoarded ? styles.statusBoarded : styles.statusWaiting]}>
            {isBoarded ? 'Boarding' : 'Waiting'}
          </Text>
        </View>
      </View>

      {entry.boarding_group !== null ? (
        <Text style={[typography.body, styles.boardingGroup]}>Boarding group #{entry.boarding_group}</Text>
      ) : null}

      <ExpiryCountdown closingTime={closingTime} timezone={timezone} />
    </Card>
  );
}

const styles = StyleSheet.create({
  attractionName: {
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  field: {
    flex: 1,
  },
  fieldLabel: {
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  fieldValue: {
    color: colors.text,
  },
  statusWaiting: {
    color: colors.warning,
  },
  statusBoarded: {
    color: colors.success,
  },
  boardingGroup: {
    marginTop: spacing.md,
    color: colors.text,
  },
});
