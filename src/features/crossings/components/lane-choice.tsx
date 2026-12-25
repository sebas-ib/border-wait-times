import { Pressable, StyleSheet, Text, View } from "react-native";

import { FONT } from "@/components/type";
import { useColors } from "@/hooks/use-colors";
import { useWords } from "@/i18n/use-words";

import type { LaneKind } from "../types";

export type LaneOption = {
  kind: LaneKind;
  name: string;
  wait: string;
  /** Says when the wait isn't a current one. */
  tag: string | null;
};

type Props = {
  options: LaneOption[];
  value: LaneKind;
  onChange: (kind: LaneKind) => void;
};

/** Every lane side by side with its wait, to compare them and pick one. */
export function LaneChoice({ options, value, onChange }: Props) {
  const colors = useColors();
  const words = useWords();
  return (
    <View style={styles.section}>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.ink }]}
      >
        {words.chooseLane}
      </Text>
      <View role="group" aria-label={words.chooseLane} style={styles.row}>
        {options.map(({ kind, name, wait, tag }) => {
          const selected = kind === value;
          const color = selected ? colors.onBlock : colors.ink;
          return (
            <Pressable
              key={kind}
              accessibilityRole="button"
              accessibilityLabel={[name, wait, tag].filter(Boolean).join(", ")}
              accessibilityState={{ selected }}
              accessibilityHint={words.laneHint}
              onPress={() => onChange(kind)}
              style={({ pressed }) => [
                styles.lane,
                { borderColor: colors.ink },
                selected && { backgroundColor: colors.block },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.name, { color }]}>{name}</Text>
              <View>
                <Text style={[styles.wait, { color }]}>{wait}</Text>
                {tag && (
                  <Text
                    style={[
                      styles.tag,
                      { color: selected ? colors.onBlock : colors.muted },
                    ]}
                  >
                    {tag}
                  </Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 22, gap: 8 },
  title: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 24 },
  row: { flexDirection: "row", gap: 8 },
  lane: {
    flex: 1,
    minHeight: 88,
    borderWidth: 2,
    paddingHorizontal: 10,
    paddingVertical: 10,
    justifyContent: "space-between",
    gap: 8,
  },
  pressed: { opacity: 0.7 },
  name: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 20 },
  wait: { fontFamily: FONT.bold, fontSize: 20, lineHeight: 25 },
  tag: { fontFamily: FONT.medium, fontSize: 14, lineHeight: 18 },
});
