import { Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/use-colors";
import {
  LANGUAGES,
  setLanguage,
  useLanguage,
  useWords,
} from "@/i18n/use-words";

import { FONT } from "./type";

/** Switches the app's language. `short` shows EN, ES and FR where space is tight. */
export function LanguageChoice({ short = false }: { short?: boolean }) {
  const colors = useColors();
  const words = useWords();
  const current = useLanguage();
  return (
    <View
      role="group"
      aria-label={words.language}
      style={[styles.row, { borderColor: colors.ink }]}
    >
      {LANGUAGES.map(({ value, label }, index) => {
        const selected = value === current;
        return (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityLanguage={value}
            accessibilityState={{ selected }}
            hitSlop={{ top: 6, bottom: 6 }}
            onPress={() => setLanguage(value)}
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
              {short ? value.toUpperCase() : label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", borderWidth: 1, alignSelf: "flex-start" },
  option: {
    minHeight: 34,
    minWidth: 44,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1,
  },
  first: { borderLeftWidth: 0 },
  pressed: { opacity: 0.7 },
  text: { fontFamily: FONT.bold, fontSize: 14 },
});
