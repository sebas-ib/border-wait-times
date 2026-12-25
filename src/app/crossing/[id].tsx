import { Stack, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { TypicalWait } from "@/features/crossings/components/typical-wait";
import {
  direction,
  laneName,
  laneWait,
  MODES,
  readingSummary,
  waitColor,
} from "@/features/crossings/format";
import { useCrossings } from "@/features/crossings/use-crossings";
import { useColors } from "@/hooks/use-colors";
import { useNow } from "@/hooks/use-now";

export default function CrossingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const now = useNow();
  const { data, failed, loading, refresh } = useCrossings();
  const crossing = data?.crossings.find((c) => c.id === id);

  if (!crossing) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background }]}>
        <Stack.Title>Crossing</Stack.Title>
        {data ? (
          <Text style={[styles.message, { color: colors.text }]}>
            CBP isn&apos;t listing this crossing right now.
          </Text>
        ) : failed && !loading ? (
          <>
            <Text style={[styles.message, { color: colors.text }]}>
              Couldn&apos;t load wait times. Check your connection and try
              again.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void refresh()}
              style={[styles.retry, { backgroundColor: colors.selected }]}
            >
              <Text style={[styles.retryLabel, { color: colors.onSelected }]}>
                Try again
              </Text>
            </Pressable>
          </>
        ) : (
          <ActivityIndicator accessibilityLabel="Loading wait times" />
        )}
      </View>
    );
  }

  const summary = readingSummary(crossing, now);
  const hasReadings = crossing.lanes.some(
    (l) => l.status === "open" || l.status === "closed",
  );

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Title>{crossing.portName}</Stack.Title>
      <View style={styles.heading}>
        {crossing.crossingName !== "" && (
          <Text
            accessibilityRole="header"
            style={[styles.name, { color: colors.text }]}
          >
            {crossing.crossingName}
          </Text>
        )}
        <Text style={[styles.meta, { color: colors.muted }]}>
          {[direction(crossing.border), crossing.hours]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text
          accessibilityRole="header"
          style={[styles.cardTitle, { color: colors.text }]}
        >
          Latest waits
        </Text>
        {!hasReadings && (
          <Text style={[styles.note, { color: colors.muted }]}>
            CBP has no current readings for this crossing.
          </Text>
        )}
        {hasReadings &&
          MODES.map(({ mode, label }) => {
            const lanes = crossing.lanes.filter(
              (l) => l.mode === mode && l.status !== "unavailable",
            );
            if (lanes.length === 0) return null;
            return (
              <View key={mode} style={styles.mode}>
                <Text style={[styles.modeLabel, { color: colors.muted }]}>
                  {label}
                </Text>
                {lanes.map((lane) => (
                  <View key={lane.kind} style={styles.lane} accessible>
                    <View style={styles.laneText}>
                      <Text style={[styles.laneName, { color: colors.text }]}>
                        {laneName(lane, crossing.border)}
                      </Text>
                      {lane.status === "open" && lane.lanesOpen !== null && (
                        <Text style={[styles.note, { color: colors.muted }]}>
                          {lane.lanesOpen === 1
                            ? "1 lane open"
                            : `${lane.lanesOpen} lanes open`}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={[styles.wait, { color: waitColor(lane, colors) }]}
                    >
                      {laneWait(lane)}
                    </Text>
                  </View>
                ))}
              </View>
            );
          })}
        {summary && (
          <Text
            style={[
              styles.note,
              { color: summary.warn ? colors.moderate : colors.muted },
            ]}
          >
            {summary.text}
          </Text>
        )}
      </View>

      <TypicalWait key={crossing.id} crossing={crossing} now={now} />

      {crossing.notice !== "" && (
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text
            accessibilityRole="header"
            style={[styles.cardTitle, { color: colors.text }]}
          >
            Notice from CBP
          </Text>
          <Text style={[styles.notice, { color: colors.text }]}>
            {crossing.notice}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  heading: { gap: 4, paddingBottom: 4 },
  name: { fontSize: 24, fontWeight: "700" },
  meta: { fontSize: 15 },
  card: { borderRadius: 14, padding: 16, gap: 16 },
  cardTitle: { fontSize: 17, fontWeight: "600" },
  mode: { gap: 10 },
  modeLabel: { fontSize: 13, fontWeight: "600" },
  lane: { flexDirection: "row", alignItems: "center", gap: 12 },
  laneText: { flex: 1 },
  laneName: { fontSize: 16 },
  wait: { fontSize: 20, fontWeight: "700", fontVariant: ["tabular-nums"] },
  note: { fontSize: 13, lineHeight: 18 },
  notice: { fontSize: 15, lineHeight: 22 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 32,
  },
  message: { fontSize: 16, textAlign: "center" },
  retry: {
    minHeight: 44,
    paddingHorizontal: 24,
    borderRadius: 22,
    justifyContent: "center",
  },
  retryLabel: { fontSize: 15, fontWeight: "600" },
});
