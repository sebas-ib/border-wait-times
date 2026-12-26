import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from "react-native";

import { FONT } from "@/components/type";
import { useColors } from "@/hooks/use-colors";
import { useWords } from "@/i18n/use-words";

import { shortWait } from "../format";
import type { HourlyWaits } from "../history";

type Props = {
  hours: HourlyWaits;
  /** The hour it is at the crossing, chosen until someone picks another. */
  currentHour: number;
};

/** The average wait for each hour of the day. Touch, hover or use the arrow keys to read one. */
export function DayGraph({ hours, currentHour }: Props) {
  const colors = useColors();
  const words = useWords();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [beforeTouch, setBeforeTouch] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const chosen = hovered ?? picked ?? currentHour;

  const step = axisStep(Math.max(...hours.map((minutes) => minutes ?? 0)));
  const top = step * 2;
  const minutes = hours[chosen];
  const time =
    words.clock(chosen) + (chosen === currentHour ? ` (${words.now})` : "");
  const wait = minutes === null ? words.noData : shortWait(minutes, words);

  const hourAt = (x: number) =>
    width > 0 ? clampHour(Math.floor((x / width) * 24)) : chosen;
  const pick = (event: GestureResponderEvent) =>
    setPicked(hourAt(event.nativeEvent.locationX));
  const move = (by: number) => {
    setHovered(null);
    setPicked(clampHour(chosen + by));
  };

  return (
    <View>
      <View style={styles.reading}>
        <Text style={[styles.time, { color: colors.ink }]}>{time}</Text>
        <Text style={[styles.wait, { color: colors.ink }]}>{wait}</Text>
      </View>

      <View style={styles.graph}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={words.averages}
          accessibilityHint={words.graphHint}
          aria-valuemin={0}
          aria-valuemax={23}
          aria-valuenow={chosen}
          aria-valuetext={`${time}, ${wait}`}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) =>
            move(event.nativeEvent.actionName === "increment" ? 1 : -1)
          }
          tabIndex={0}
          onKeyDown={(event) => {
            const by = KEYS[event.nativeEvent.key];
            if (!by) return;
            event.preventDefault();
            move(by);
          }}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onResponderGrant={(event) => {
            setBeforeTouch(picked);
            pick(event);
          }}
          onResponderMove={pick}
          // The page takes over when the finger moves up or down, so that touch wasn't a pick.
          onResponderTerminationRequest={() => true}
          onResponderTerminate={() => setPicked(beforeTouch)}
          onPointerMove={({ nativeEvent }) => {
            if (nativeEvent.pointerType === "mouse")
              setHovered(hourAt(nativeEvent.offsetX));
          }}
          onPointerLeave={() => setHovered(null)}
          style={styles.plot}
        >
          {/* Nothing inside takes touches, so positions are always measured from the plot. */}
          <View style={[StyleSheet.absoluteFill, styles.untouchable]}>
            {[0, step].map((from) => (
              <View
                key={from}
                style={[
                  styles.gridline,
                  { top: `${(from / top) * 100}%`, borderColor: colors.grid },
                ]}
              />
            ))}
            <View style={styles.bars}>
              {hours.map((value, hour) => (
                <View key={hour} style={styles.column}>
                  {value !== null && (
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${(value / top) * 100}%`,
                          backgroundColor:
                            hour === chosen ? colors.ink : colors.bar,
                        },
                      ]}
                    />
                  )}
                </View>
              ))}
            </View>
          </View>
        </View>
        <View aria-hidden style={styles.scale}>
          {[top, step].map((value) => (
            <Text
              key={value}
              maxFontSizeMultiplier={1.2}
              style={[
                styles.scaleLabel,
                { top: `${(1 - value / top) * 100}%`, color: colors.muted },
              ]}
            >
              {words.duration(Math.floor(value / 60), value % 60)}
            </Text>
          ))}
        </View>
      </View>

      <View aria-hidden style={[styles.times, { borderTopColor: colors.ink }]}>
        {[6, 12, 18]
          .filter((hour) => Math.abs(hour - currentHour) >= NOW_ROOM)
          .map((hour) => (
            <Text
              key={hour}
              maxFontSizeMultiplier={1.2}
              style={[styles.tick, tickPlace(hour), { color: colors.muted }]}
            >
              {words.clock(hour)}
            </Text>
          ))}
        <Text
          maxFontSizeMultiplier={1.2}
          style={[
            styles.tick,
            styles.now,
            tickPlace(currentHour),
            { color: colors.ink },
          ]}
        >
          {words.now}
        </Text>
      </View>
    </View>
  );
}

const KEYS: Record<string, number | undefined> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
};

/** Hours around "now" that its label needs to itself. */
const NOW_ROOM = 5;
const TICK_WIDTH = 96;
const SCALE_WIDTH = 56;

const clampHour = (hour: number) => Math.min(23, Math.max(0, hour));

/** The gap between the two gridlines, keeping their labels to round times. */
function axisStep(longest: number): number {
  return (
    [5, 10, 15, 30, 60].find((step) => step * 2 >= longest) ??
    Math.ceil(longest / 120) * 60
  );
}

/** Centers a label under its hour, or lines it up with the edge when it would stick out. */
function tickPlace(hour: number) {
  if (hour < 3) return { left: 0, textAlign: "left" } as const;
  if (hour > 20) return { right: 0, textAlign: "right" } as const;
  return {
    left: `${((hour + 0.5) / 24) * 100}%`,
    marginLeft: -TICK_WIDTH / 2,
    textAlign: "center",
  } as const;
}

const styles = StyleSheet.create({
  reading: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: 12,
    marginBottom: 16,
  },
  time: { fontFamily: FONT.medium, fontSize: 18, lineHeight: 24 },
  wait: { fontFamily: FONT.bold, fontSize: 28, lineHeight: 34 },
  graph: { flexDirection: "row", height: 170 },
  plot: { flex: 1, cursor: "pointer" },
  untouchable: { pointerEvents: "none" },
  gridline: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
  bars: { flex: 1, flexDirection: "row" },
  column: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 1 },
  /** An hour with no wait still shows as a sliver, unlike an hour with no data. */
  bar: { minHeight: 3 },
  scale: { width: SCALE_WIDTH },
  scaleLabel: {
    position: "absolute",
    right: 0,
    marginTop: -9,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 18,
  },
  times: { height: 26, marginRight: SCALE_WIDTH, borderTopWidth: 2 },
  tick: {
    position: "absolute",
    top: 5,
    width: TICK_WIDTH,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 18,
  },
  now: { fontFamily: FONT.bold },
});
