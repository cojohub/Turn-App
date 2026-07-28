import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';
import { formatClosingTime, formatCountdown, getSecondsUntilParkClose } from '@shared/lib/parkTime';

interface ExpiryCountdownProps {
  closingTime: string;
  timezone: string;
}

export function ExpiryCountdown({ closingTime, timezone }: ExpiryCountdownProps) {
  const [secondsLeft, setSecondsLeft] = useState(() => getSecondsUntilParkClose(closingTime, timezone));

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(getSecondsUntilParkClose(closingTime, timezone));
    }, 1000);
    return () => clearInterval(interval);
  }, [closingTime, timezone]);

  if (secondsLeft <= 0) {
    return (
      <View style={styles.container}>
        <Text style={[typography.caption, styles.expired]}>Park is closed — this ticket has expired.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[typography.caption, styles.label]}>
        Valid until park closes at {formatClosingTime(closingTime)}
      </Text>
      <Text style={[typography.bodyBold, styles.countdown]}>{formatCountdown(secondsLeft)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.sm,
  },
  label: {
    color: colors.textMuted,
  },
  countdown: {
    color: colors.primary,
    marginTop: spacing.xs,
  },
  expired: {
    color: colors.danger,
  },
});
