import { Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/use-colors";

import { FONT } from "./type";

type Props<T extends string> = {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Pick one of a few options. The chosen one is filled in. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  const colors = useColors();
  return (
    <View
      style={[styles.row, { borderColor: colors.ink }]}
      role="group"
      aria-label={label}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              { borderLeftColor: colors.ink },
              index === 0 && styles.first,
              selected && { backgroundColor: colors.block },
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.text,
                { color: selected ? colors.onBlock : colors.ink },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", borderWidth: 1 },
  option: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1,
  },
  first: { borderLeftWidth: 0 },
  pressed: { opacity: 0.7 },
  text: { fontFamily: FONT.bold, fontSize: 16 },
});
