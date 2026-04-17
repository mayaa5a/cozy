import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Spacing } from '../../lib/constants';

interface DividerProps {
  vertical?: number;
  style?: ViewStyle;
}

export default function Divider({ vertical = Spacing.lg, style }: DividerProps) {
  return (
    <View
      style={[
        styles.divider,
        { marginVertical: vertical },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
