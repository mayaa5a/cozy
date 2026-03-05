import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius } from '../../lib/constants';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
}

const HEIGHT: Record<Size, number> = { sm: 40, md: 52, lg: 56 };
const FONT_SIZE: Record<Size, number> = { sm: 14, md: 16, lg: 17 };
const H_PADDING: Record<Size, number> = { sm: 16, md: 24, lg: 28 };

export default function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const containerStyle: ViewStyle[] = [
    styles.base,
    {
      height: HEIGHT[size],
      paddingHorizontal: H_PADDING[size],
      borderRadius: Radius.full,
      opacity: isDisabled ? 0.5 : 1,
      alignSelf: fullWidth ? 'stretch' : 'auto',
    },
    variantStyles[variant].container,
    style ?? {},
  ];

  const textStyle: TextStyle[] = [
    styles.label,
    { fontSize: FONT_SIZE[size] },
    variantStyles[variant].text,
  ];

  const iconColor = variantStyles[variant].iconColor;

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={iconColor} size="small" />
      ) : (
        <View style={styles.row}>
          {icon && iconPosition === 'left' && (
            <Ionicons name={icon} size={FONT_SIZE[size] + 2} color={iconColor} style={styles.iconLeft} />
          )}
          <Text style={textStyle}>{label}</Text>
          {icon && iconPosition === 'right' && (
            <Ionicons name={icon} size={FONT_SIZE[size] + 2} color={iconColor} style={styles.iconRight} />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const variantStyles: Record<
  Variant,
  { container: ViewStyle; text: TextStyle; iconColor: string }
> = {
  primary: {
    container: { backgroundColor: Colors.primary },
    text: { color: Colors.white },
    iconColor: Colors.white,
  },
  secondary: {
    container: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.text },
    text: { color: Colors.text },
    iconColor: Colors.text,
  },
  ghost: {
    container: { backgroundColor: Colors.transparent },
    text: { color: Colors.primary },
    iconColor: Colors.primary,
  },
  destructive: {
    container: { backgroundColor: Colors.error },
    text: { color: Colors.white },
    iconColor: Colors.white,
  },
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontWeight: '600',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
