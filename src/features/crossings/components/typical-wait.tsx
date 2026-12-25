import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { Chips } from "@/components/chips";
import { useColors } from "@/hooks/use-colors";

import { laneName, MODES, portClock } from "../format";
import type { Crossing, LaneKind, TravelMode } from "../types";
import { useDayHistory } from "../use-day-history";
import { HourlyChart } from "./hourly-chart";

const WEEKDAYS = [
  "Sundays",
  "Mondays",
  "Tuesdays",
  "Wednesdays",
  "Thursdays",
  "Fridays",
  "Saturdays",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type Props = { crossing: Crossing; now: number };

export function TypicalWait({ crossing, now }: Props) {
  const colors = useColors();
  const modes = MODES.filter(({ mode }) =>
    crossing.lanes.some((l) => l.mode === mode && l.status !== "unavailable"),
  );
  const [mode, setMode] = useState<TravelMode>(modes[0]?.mode ?? "car");
  const [pickedKind, setPickedKind] = useState<LaneKind>("standard");

  const clock = portClock(crossing, now);
  const { loading, history } = useDayHistory({
    id: crossing.id,
    mode,
    month: clock.month,
    weekday: clock.weekday,
  });

  const lanes = crossing.lanes.filter(
    (l) => l.mode === mode && history?.[l.kind],
  );
  const lane = lanes.find((l) => l.kind === pickedKind) ?? lanes[0];
  const hours = lane && history?.[lane.kind];

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.text }]}
      >
        Typical wait today
      </Text>
      {modes.length > 1 && (
        <Chips
          onCard
          options={modes.map((m) => ({ value: m.mode, label: m.label }))}
          value={mode}
          onChange={setMode}
        />
      )}
      {lanes.length > 1 && lane && (
        <Chips
          onCard
          options={lanes.map((l) => ({
            value: l.kind,
            label: laneName(l, crossing.border),
          }))}
          value={lane.kind}
          onChange={setPickedKind}
        />
      )}
      {loading ? (
        <ActivityIndicator
          style={styles.loading}
          accessibilityLabel="Loading typical waits"
        />
      ) : hours ? (
        <>
          <HourlyChart hours={hours} currentHour={clock.hour} />
          <Text style={[styles.note, { color: colors.muted }]}>
            {`${laneName(lane, crossing.border)} lane, average minutes on ${WEEKDAYS[clock.weekday]} in ${MONTHS[clock.month - 1]}. Empty hours mean no wait or no data.`}
          </Text>
        </>
      ) : (
        <Text style={[styles.note, { color: colors.muted }]}>
          {history
            ? "CBP has no typical waits for this today."
            : "Typical waits aren't available right now."}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 16, gap: 16 },
  title: { fontSize: 17, fontWeight: "600" },
  loading: { height: 180 },
  note: { fontSize: 13, lineHeight: 18 },
});
