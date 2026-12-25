import { StyleSheet, Text, View } from "react-native";

import { useColors, type Colors } from "@/hooks/use-colors";

import { laneName, laneWait, readingSummary } from "../format";
import type { Crossing, Lane, TravelMode } from "../types";

const MODES: { mode: TravelMode; label: string }[] = [
  { mode: "car", label: "Car" },
  { mode: "walk", label: "Walking" },
  { mode: "truck", label: "Truck" },
];

function waitColor(lane: Lane, colors: Colors) {
  if (lane.status !== "open" || lane.delayMinutes === null) return colors.muted;
  if (lane.delayMinutes <= 15) return colors.clear;
  return lane.delayMinutes <= 45 ? colors.moderate : colors.heavy;
}

type Props = { crossing: Crossing; title: string | null; now: number };

export function CrossingRow({ crossing, title, now }: Props) {
  const colors = useColors();
  const summary = readingSummary(crossing, now);
  // When nothing has a reading, the name alone says enough under "No current readings".
  const hasReadings = crossing.lanes.some(
    (l) => l.status === "open" || l.status === "closed",
  );
  const modes = (hasReadings ? MODES : [])
    .map(({ mode, label }) => ({
      label,
      lanes: crossing.lanes.filter(
        (l) => l.mode === mode && l.status !== "unavailable",
      ),
    }))
    .filter(({ lanes }) => lanes.length > 0);

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      {title && (
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      )}
      {modes.map(({ label, lanes }) => {
        const allClosed = lanes.every((l) => l.status === "closed");
        return (
          <View key={label} style={styles.mode}>
            <Text style={[styles.modeLabel, { color: colors.muted }]}>
              {label}
            </Text>
            <View style={styles.lanes}>
              {allClosed ? (
                <Text style={[styles.wait, { color: colors.muted }]}>
                  Closed
                </Text>
              ) : (
                lanes.map((lane) => (
                  <View key={lane.kind} style={styles.lane} accessible>
                    <Text
                      style={[styles.wait, { color: waitColor(lane, colors) }]}
                    >
                      {laneWait(lane)}
                    </Text>
                    <Text style={[styles.laneName, { color: colors.muted }]}>
                      {laneName(lane, crossing.border)}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </View>
        );
      })}
      {summary && (
        <Text
          style={[
            styles.summary,
            { color: summary.warn ? colors.moderate : colors.muted },
          ]}
        >
          {summary.text}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 16, gap: 12, marginBottom: 8 },
  title: { fontSize: 17, fontWeight: "600" },
  mode: { flexDirection: "row", gap: 12 },
  modeLabel: { width: 64, fontSize: 15, lineHeight: 22 },
  lanes: { flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 12 },
  lane: { minWidth: 72 },
  wait: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  laneName: { fontSize: 13 },
  summary: { fontSize: 13 },
});
