import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useColors } from '@/hooks/use-colors';

import type { BorderFilter } from '../sections';

const OPTIONS: { value: BorderFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'mexico', label: 'Mexico' },
  { value: 'canada', label: 'Canada' },
];

type Props = { value: BorderFilter; onChange: (value: BorderFilter) => void };

export function BorderFilterControl({ value, onChange }: Props) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              { backgroundColor: selected ? colors.selected : colors.card },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.label, { color: selected ? colors.onSelected : colors.text }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  option: { minHeight: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  label: { fontSize: 15, fontWeight: '600' },
});
