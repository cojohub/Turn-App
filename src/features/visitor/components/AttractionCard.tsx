import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@shared/components/Button';
import { Card } from '@shared/components/Card';
import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import type { Database } from '@shared/types/database';

type QueueEntry = Database['public']['Tables']['queue_entries']['Row'];

interface AttractionCardProps {
  name: string;
  waitingCount: number;
  myEntry: QueueEntry | undefined;
  onJoin: () => void;
  onViewTicket: () => void;
  joining: boolean;
}

export function AttractionCard({ name, waitingCount, myEntry, onJoin, onViewTicket, joining }: AttractionCardProps) {
  return (
    <Card style={styles.card}>
      <Text style={[typography.h3, styles.name]}>{name}</Text>
      <Text style={[typography.body, styles.waiting]}>
        {waitingCount} {waitingCount === 1 ? 'person' : 'people'} waiting
      </Text>

      {myEntry ? (
        <Button
          label={myEntry.status === 'boarded' ? 'Your turn — View Ticket' : 'View Ticket'}
          variant={myEntry.status === 'boarded' ? 'primary' : 'secondary'}
          onPress={onViewTicket}
        />
      ) : (
        <Button label="Join Queue" onPress={onJoin} loading={joining} />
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
});
