import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from "react-native";

import { useColors } from "@/hooks/use-colors";

import { chartMax, formatHour, formatMinutes } from "../format";
import type { HourlyWaits } from "../history";

const PLOT_HEIGHT = 140;
const AXIS_HOURS = [0, 6, 12, 18];

type Props = { hours: HourlyWaits; currentHour: number };

/** Average wait by hour. Tap or drag across the bars to read another hour. */
export function HourlyChart({ hours, currentHour }: Props) {
  const colors = useColors();
  const [picked, setPicked] = useState<number | null>(null);
  const [width, setWidth] = useState(0);

  const hour = picked ?? currentHour;
  const minutes = hours[hour];
  const max = chartMax(Math.max(...hours.map((value) => value ?? 0)));
  const value =
    minutes === null
      ? "No data"
      : minutes === 0
        ? "No wait recorded"
        : `Usually ${formatMinutes(minutes)}`;
  const when = `${hour === currentHour ? "Now, " : ""}${formatHour(hour)}`;

  const pick = (event: GestureResponderEvent) => {
    if (width === 0) return;
    const next = Math.floor((event.nativeEvent.locationX / width) * 24);
    setPicked(Math.min(23, Math.max(0, next)));
  };

  return (
    <View style={styles.container}>
      <View>
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.when, { color: colors.muted }]}>{when}</Text>
      </View>
      <View style={styles.chart}>
        <View
          style={styles.plot}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={pick}
          onResponderMove={pick}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Typical wait by hour"
          accessibilityValue={{ text: `${when}: ${value}` }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={({ nativeEvent }) =>
            setPicked(
              (hour + (nativeEvent.actionName === "increment" ? 1 : 23)) % 24,
            )
          }
        >
          {/* Touches must land on the plot itself, so that positions are measured from it. */}
          <View style={[StyleSheet.absoluteFill, styles.untouchable]}>
            {[0, 0.5, 1].map((part) => (
              <View
                key={part}
                style={[
                  styles.gridline,
                  {
                    bottom: part * PLOT_HEIGHT,
                    backgroundColor: colors.border,
                  },
                ]}
              />
            ))}
            <View style={styles.bars}>
              {hours.map((bar, index) => (
                <View key={index} style={styles.slot}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: ((bar ?? 0) / max) * PLOT_HEIGHT,
                        backgroundColor:
                          index === hour ? colors.text : colors.chart,
                      },
                    ]}
                  />
                </View>
              ))}
            </View>
          </View>
        </View>
        <View style={styles.yAxis}>
          {[1, 0.5, 0].map((part) => (
            <Text key={part} style={[styles.axis, { color: colors.muted }]}>
              {part * max}
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.xAxis}>
        {AXIS_HOURS.map((tick) => (
          <Text key={tick} style={[styles.tick, { color: colors.muted }]}>
            {formatHour(tick)}
          </Text>
        ))}
      </View>
    </View>
  );
}

const Y_AXIS_WIDTH = 34;

const styles = StyleSheet.create({
  container: { gap: 12 },
  value: { fontSize: 22, fontWeight: "700", fontVariant: ["tabular-nums"] },
  when: { fontSize: 13, marginTop: 2 },
  chart: { flexDirection: "row", height: PLOT_HEIGHT },
  plot: { flex: 1 },
  untouchable: { pointerEvents: "none" },
  gridline: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  bars: { flex: 1, flexDirection: "row", alignItems: "flex-end" },
  slot: { flex: 1, paddingHorizontal: 1, alignItems: "center" },
  bar: {
    width: "100%",
    maxWidth: 24,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  yAxis: {
    width: Y_AXIS_WIDTH,
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginVertical: -8,
  },
  axis: { fontSize: 12, lineHeight: 16, fontVariant: ["tabular-nums"] },
  xAxis: { flexDirection: "row", marginRight: Y_AXIS_WIDTH, marginTop: -4 },
  tick: { flex: 1, fontSize: 12 },
});
