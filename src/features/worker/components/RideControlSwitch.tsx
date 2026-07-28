import { StyleSheet, Switch, Text, View } from 'react-native';

import { colors } from '@shared/theme/colors';
import { spacing } from '@shared/theme/spacing';
import { typography } from '@shared/theme/typography';

interface RideControlSwitchProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  danger?: boolean;
}

export function RideControlSwitch({ label, value, onValueChange, disabled, danger }: RideControlSwitchProps) {
  return (
    <View style={styles.row}>
      <Text style={[typography.bodyBold, styles.label]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.border, true: danger ? colors.danger : colors.success }}
        style={styles.switch}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  label: {
    flex: 1,
  },
  switch: {
    transform: [{ scaleX: 1.3 }, { scaleY: 1.3 }],
  },
});
