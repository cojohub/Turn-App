import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { Database } from '@shared/types/database';

type ActivityLogEntry = Database['public']['Tables']['attraction_activity_log']['Row'];

const ACTION_LABELS: Record<string, string> = {
  advance_round: 'Advanced round',
  queues_deleted: 'All queues deleted',
  ride_control_access_gate_open: 'Access gate',
  ride_control_safety_bars_locked: 'Safety bars',
  ride_control_emergency_mode: 'Emergency mode',
  ride_control_clearance_confirmed: 'Clearance status',
};

function describeAction(entry: ActivityLogEntry): string {
  const label = ACTION_LABELS[entry.action] ?? entry.action;
  if (entry.action.startsWith('ride_control_')) {
    const value = (entry.metadata as { value?: boolean }).value;
    return `${label} ${value ? 'enabled' : 'disabled'}`;
  }
  if (entry.action === 'advance_round') {
    const group = (entry.metadata as { boarding_group?: number }).boarding_group;
    return group ? `${label} — group #${group}` : label;
  }
  return label;
}

interface ActivityLogListProps {
  entries: ActivityLogEntry[];
}

export function ActivityLogList({ entries }: ActivityLogListProps) {
  if (entries.length === 0) {
    return <Text style={[typography.caption, styles.empty]}>No activity yet.</Text>;
  }

  return (
    <View>
      {entries.map((entry) => (
        <View key={entry.id} style={styles.row}>
          <Text style={[typography.body, styles.action]}>{describeAction(entry)}</Text>
          <Text style={[typography.caption, styles.time]}>{new Date(entry.created_at).toLocaleTimeString()}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  action: {
    color: colors.text,
  },
  time: {
    color: colors.textMuted,
  },
});
