import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@shared/components/Button';
import { Card } from '@shared/components/Card';
import { ExpiryCountdown } from '@features/visitor/components/ExpiryCountdown';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

interface TurnNotificationCardProps {
  attractionName: string;
  boardingGroup: number | null;
  closingTime: string;
  timezone: string;
  onViewTicket: () => void;
}

// Never a blocking popup — a small, dismissible-by-collapsing card that lives inline
// on the Queue page, per spec ("Your turn has arrived!" must never block content).
export function TurnNotificationCard({
  attractionName,
  boardingGroup,
  closingTime,
  timezone,
  onViewTicket,
}: TurnNotificationCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card style={styles.card}>
      <Pressable style={styles.header} onPress={() => setExpanded((value) => !value)} accessibilityRole="button">
        <Text style={[typography.bodyBold, styles.title]}>🎉 Your turn has arrived!</Text>
        <Text style={styles.arrow}>{expanded ? '▲' : '▼'}</Text>
      </Pressable>

      {expanded ? (
        <View style={styles.details}>
          <Text style={[typography.body, styles.attraction]}>{attractionName}</Text>
          {boardingGroup !== null ? (
            <Text style={[typography.caption, styles.boardingGroup]}>Boarding group #{boardingGroup}</Text>
          ) : null}
          <ExpiryCountdown closingTime={closingTime} timezone={timezone} />
          <View style={styles.button}>
            <Button label="View Queue Ticket" onPress={onViewTicket} />
          </View>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderColor: colors.success,
    backgroundColor: '#F0FDF4',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: colors.success,
  },
  arrow: {
    color: colors.success,
  },
  details: {
    marginTop: spacing.md,
  },
  attraction: {
    color: colors.text,
  },
  boardingGroup: {
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  button: {
    marginTop: spacing.md,
  },
});
