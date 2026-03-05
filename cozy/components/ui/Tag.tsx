import { View, Text, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { Colors, Radius } from '../../lib/constants';

interface TagProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export default function Tag({ label, selected = false, onPress, style }: TagProps) {
  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.tag,
        selected ? styles.tagSelected : styles.tagUnselected,
        style,
      ]}
    >
      <Text style={[styles.label, selected ? styles.labelSelected : styles.labelUnselected]}>
        {label}
      </Text>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1.5,
  },
  tagSelected: {
    backgroundColor: Colors.text,
    borderColor: Colors.text,
  },
  tagUnselected: {
    backgroundColor: Colors.white,
    borderColor: Colors.border,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  labelSelected: {
    color: Colors.white,
  },
  labelUnselected: {
    color: Colors.text,
  },
});
