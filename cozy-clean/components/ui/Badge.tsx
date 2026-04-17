import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius } from '../../lib/constants';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: Colors.primary, text: Colors.white },
  success: { bg: Colors.successFaint, text: Colors.success },
  warning: { bg: Colors.warningFaint, text: Colors.warning },
  error: { bg: Colors.errorFaint, text: Colors.error },
  neutral: { bg: Colors.surface, text: Colors.textSecondary },
};

export default function Badge({ label, variant = 'primary', style }: BadgeProps) {
  const { bg, text } = VARIANT_STYLES[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
