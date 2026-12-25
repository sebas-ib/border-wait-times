import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { FONT } from "@/components/type";
import { useColors } from "@/hooks/use-colors";
import { useWords } from "@/i18n/use-words";

import { isFresh, laneName, laneWait, readingAge } from "../format";
import type { Stop } from "../line-map";

type Props = {
  stop: Stop;
  now: number;
  first: boolean;
  last: boolean;
  /** Lays the line out from left to right, for wide windows. */
  across: boolean;
};

/** One crossing on the line, with its wait. */
export function MapStop({ stop, now, first, last, across }: Props) {
  const colors = useColors();
  const words = useWords();
  const { crossing, lane, longest } = stop;
  // Only a mouse or trackpad hovers, so this never triggers from a touch.
  const [hovered, setHovered] = useState(false);
  const still = useReducedMotion();
  const duration = still ? 0 : HOVER_MS;
  const old = lane.status === "open" && !isFresh(lane, now);
  const age = readingAge(lane, now, words);
  const oldNote =
    old &&
    (lane.reportedAt === null
      ? (age ?? words.oldReport)
      : words.old(age ?? ""));
  const notes = [
    longest && words.longest,
    lane.kind !== "standard" &&
      words.only(laneName(lane, crossing.border, words)),
    oldNote,
  ].filter(Boolean);

  const dot = (
    <Animated.View
      style={[
        styles.dot,
        {
          borderColor: colors.ink,
          backgroundColor: hovered ? colors.ink : colors.background,
          transform: [{ scale: hovered && !still ? 1.5 : 1 }],
          transitionProperty: ["transform", "backgroundColor"],
          transitionDuration: duration,
          transitionTimingFunction: "ease-out",
        },
        longest && {
          borderColor: colors.longest,
          backgroundColor: colors.longest,
        },
      ]}
    />
  );
  const track = { backgroundColor: colors.ink };
  const name = (
    <>
      <Text
        style={[
          styles.port,
          { color: colors.ink },
          hovered && styles.underlined,
        ]}
      >
        {crossing.portName}
      </Text>
      {crossing.crossingName !== "" && (
        <Text style={[styles.crossing, { color: colors.muted }]}>
          {crossing.crossingName}
        </Text>
      )}
    </>
  );
  const wait = (
    <>
      <Animated.Text
        style={[
          styles.wait,
          {
            color: colors.ink,
            transformOrigin: across ? "left bottom" : "right center",
            transform: [{ scale: hovered && !still ? 1.15 : 1 }],
            transitionProperty: "transform",
            transitionDuration: duration,
            transitionTimingFunction: "ease-out",
          },
          lane.status !== "open" && [styles.waitQuiet, { color: colors.muted }],
        ]}
      >
        {laneWait(lane, words)}
      </Animated.Text>
      {notes.map((note) => (
        <Text
          key={String(note)}
          style={[
            styles.note,
            !across && styles.noteRight,
            {
              color:
                note === words.longest
                  ? colors.longest
                  : note === oldNote
                    ? colors.warning
                    : colors.muted,
            },
          ]}
        >
          {note}
        </Text>
      ))}
    </>
  );

  return (
    <Link
      href={{
        pathname: "/crossing/[id]",
        params: { id: crossing.id, mode: lane.mode },
      }}
      asChild
    >
      <Pressable
        accessibilityLabel={[
          crossing.portName,
          crossing.crossingName,
          laneWait(lane, words),
          ...notes,
        ]
          .filter(Boolean)
          .join(", ")}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        accessibilityHint={words.stopHint}
        style={StyleSheet.flatten(across ? styles.cell : styles.row)}
      >
        {across ? (
          <>
            <View style={styles.cellWait}>{wait}</View>
            <View style={styles.cellLine}>
              <View
                style={[
                  styles.trackAcross,
                  track,
                  last && styles.trackAcrossEnd,
                ]}
              />
              {dot}
            </View>
            <View style={styles.cellName}>{name}</View>
          </>
        ) : (
          <>
            <View style={styles.rail}>
              <View style={[styles.track, !first && track]} />
              <View style={[styles.track, !last && track]} />
              <View style={styles.dotDown}>{dot}</View>
            </View>
            <View style={styles.name}>{name}</View>
            <View style={styles.rowWait}>{wait}</View>
          </>
        )}
      </Pressable>
    </Link>
  );
}

const DOT = 22;
const LINE = 10;
const HOVER_MS = 180;

const styles = StyleSheet.create({
  noteRight: { textAlign: "right" },
  row: { flexDirection: "row", minHeight: 72 },
  rail: { width: DOT, alignItems: "center" },
  track: { flex: 1, width: LINE },
  dotDown: {
    position: "absolute",
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 5 },
  name: {
    flex: 1,
    justifyContent: "center",
    paddingLeft: 14,
    paddingVertical: 8,
  },
  rowWait: {
    maxWidth: "48%",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingLeft: 12,
    paddingVertical: 8,
  },
  cell: { width: `${100 / 6}%`, paddingBottom: 4 },
  cellWait: { flex: 1, justifyContent: "flex-end", paddingRight: 16 },
  cellLine: { height: DOT, justifyContent: "center", marginVertical: 8 },
  trackAcross: {
    position: "absolute",
    left: 0,
    right: 0,
    top: (DOT - LINE) / 2,
    height: LINE,
  },
  trackAcrossEnd: { right: undefined, width: DOT / 2 },
  /** Room for the longest names, so that the line stays level along a row. */
  cellName: { paddingRight: 16, minHeight: 90 },
  port: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 23 },
  crossing: { fontFamily: FONT.medium, fontSize: 15, lineHeight: 20 },
  underlined: { textDecorationLine: "underline" },
  wait: { fontFamily: FONT.bold, fontSize: 24, lineHeight: 29 },
  waitQuiet: { fontSize: 18, lineHeight: 23 },
  note: {
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 18,
    flexShrink: 1,
  },
});
