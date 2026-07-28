import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

interface QueueOverviewRowProps {
  name: string;
  waitingCount: number;
}

export function QueueOverviewRow({ name, waitingCount }: QueueOverviewRowProps) {
  return (
    <View style={styles.row}>
      <Text style={[typography.body, styles.name]}>{name}</Text>
      <Text style={[typography.bodyBold, styles.count]}>{waitingCount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  name: {
    color: colors.text,
  },
  count: {
    color: colors.primary,
  },
});
