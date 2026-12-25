import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Choice } from "@/components/choice";
import { FONT } from "@/components/type";
import { useColors } from "@/hooks/use-colors";
import { useWide } from "@/hooks/use-wide";
import { useWords } from "@/i18n/use-words";
import type { Words } from "@/i18n/words";

import { restOfDay, waitNow, type WaitNow } from "../answer";
import {
  laneName,
  MODES,
  portClock,
  readingAge,
  shortWait,
  spellWait,
} from "../format";
import { mainLane } from "../line-map";
import { placeOf } from "../places";
import type { Border, Crossing, Lane, LaneKind, TravelMode } from "../types";
import { useDayHistory } from "../use-day-history";
import { LaneChoice } from "./lane-choice";
import { Traffic } from "./traffic";

type Props = { crossing: Crossing; now: number; initialMode?: TravelMode };

/** How long the wait is, and what is usual for the rest of the day. */
export function AnswerView({ crossing, now, initialMode }: Props) {
  const colors = useColors();
  const words = useWords();
  const wide = useWide();
  const modes = MODES.filter((mode) =>
    crossing.lanes.some((l) => l.mode === mode && l.status !== "unavailable"),
  );
  const [pickedMode, setMode] = useState(initialMode);
  const [pickedKind, setKind] = useState<LaneKind | null>(null);
  const mode = modes.find((m) => m === pickedMode) ?? modes[0] ?? "car";

  const clock = portClock(crossing, now);
  const day = words.days[clock.weekday];
  const { loading, history } = useDayHistory({
    id: crossing.id,
    mode,
    month: clock.month,
    weekday: clock.weekday,
  });

  const lanes = crossing.lanes.filter(
    (l) => l.mode === mode && l.status !== "unavailable",
  );
  const lane =
    lanes.find((l) => l.kind === pickedKind) ?? mainLane(crossing, mode);
  if (!lane) {
    return (
      <Text style={[styles.sentence, { color: colors.ink }]}>
        {words.noWaits}
      </Text>
    );
  }

  const describe = (l: Lane) => waitNow(l, history?.[l.kind], clock.hour, now);
  const answer = describe(lane);
  // Without any report the answer is the usual wait, so hold it until that arrives.
  const waiting = loading && answer.source === "unknown";
  const averages = restOfDay(history?.[lane.kind], clock.hour);
  // Road traffic says nothing about the line for people on foot.
  const place = mode === "walk" ? null : placeOf(crossing.id);
  const options = lanes.map((l) => {
    const current = describe(l);
    return {
      kind: l.kind,
      name: laneName(l, crossing.border, words),
      wait:
        loading && current.source === "unknown"
          ? "…"
          : shortAnswer(current, words),
      tag:
        current.source === "old"
          ? words.oldTag
          : current.source === "usual"
            ? words.usualTag
            : null,
    };
  });

  return (
    <View>
      {modes.length > 1 && (
        <View style={[styles.modes, wide && styles.modesWide]}>
          <Choice
            label={words.howCrossing}
            options={modes.map((m) => ({ value: m, label: words.modes[m] }))}
            value={mode}
            onChange={(next) => {
              setMode(next);
              setKind(null);
            }}
          />
        </View>
      )}
      <View style={wide && styles.columns}>
        <View style={wide && styles.column}>
          {lanes.length > 1 ? (
            <>
              <LaneChoice
                options={options}
                value={lane.kind}
                onChange={setKind}
              />
              <Text style={[styles.about, { color: colors.ink }]}>
                {laneFor(lane, crossing.border, words)}
              </Text>
            </>
          ) : (
            <Text style={[styles.lane, { color: colors.ink }]}>
              {lane.kind === "standard"
                ? words.standardLanes
                : laneName(lane, crossing.border, words)}
            </Text>
          )}
          {waiting ? (
            <Text style={[styles.sentence, { color: colors.muted }]}>
              {words.checking}
            </Text>
          ) : (
            <View accessible accessibilityRole="text">
              <Text
                style={[
                  styles.answer,
                  wide && styles.answerWide,
                  { color: colors.ink },
                ]}
              >
                {headline(answer, words)}
              </Text>
              <Text style={[styles.sentence, { color: colors.ink }]}>
                {explain(answer, lane, day, now, words)}
              </Text>
              {answer.source === "old" && (
                <Text style={[styles.warning, { color: colors.warning }]}>
                  {words.oldWarning}
                </Text>
              )}
              {answer.source === "usual" && (
                <Text style={[styles.detail, { color: colors.muted }]}>
                  {words.noReportNow}
                </Text>
              )}
              {answer.source === "latest" && lane.lanesOpen !== null && (
                <Text style={[styles.detail, { color: colors.muted }]}>
                  {words.lanesOpen(lane.lanesOpen)}
                </Text>
              )}
            </View>
          )}

          {place && <Traffic place={place} />}
        </View>

        <View style={wide && styles.column}>
          {averages.length > 0 && (
            <View style={[styles.list, wide && styles.listWide]}>
              <Text
                accessibilityRole="header"
                style={[styles.listTitle, { color: colors.ink }]}
              >
                {words.averages}
              </Text>
              {averages.map((item) => (
                <View
                  key={item.hour}
                  accessible
                  style={[styles.item, { borderTopColor: colors.ink }]}
                >
                  <Text style={[styles.itemName, { color: colors.ink }]}>
                    {words.clock(item.hour)}
                    {item.hour === clock.hour && ` (${words.now})`}
                  </Text>
                  <Text style={[styles.itemWait, { color: colors.ink }]}>
                    {shortWait(item.minutes, words)}
                  </Text>
                </View>
              ))}
              <Text style={[styles.detail, { color: colors.muted }]}>
                {words.averagesFor(day)}
              </Text>
            </View>
          )}
          {!loading && !history?.[lane.kind] && (
            <Text style={[styles.detail, styles.list, { color: colors.muted }]}>
              {history ? words.noUsual : words.usualFailed}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

function headline(answer: WaitNow, words: Words): string {
  if (answer.minutes !== null) return spellWait(answer.minutes, words);
  return answer.source === "closed" ? words.closed : words.noReport;
}

function explain(
  answer: WaitNow,
  lane: Lane,
  day: string,
  now: number,
  words: Words,
): string {
  const age = readingAge(lane, now, words);
  switch (answer.source) {
    case "latest":
      return words.latest(answer.minutes, age === words.justNow ? null : age);
    case "usual":
      return words.usual(day);
    case "old":
      return lane.reportedAt === null || age === null
        ? words.lastReport(age)
        : words.wasWait(answer.minutes, age);
    case "closed":
      return words.closedReported(age);
    case "unknown":
      return words.notSent;
  }
}

function shortAnswer(answer: WaitNow, words: Words): string {
  return answer.minutes === null
    ? headline(answer, words)
    : shortWait(answer.minutes, words);
}

function laneFor(lane: Lane, border: Border, words: Words): string {
  if (lane.kind !== "trusted") return words.laneFor[lane.kind];
  return border === "canada" ? words.laneFor.nexus : words.laneFor.sentri;
}

const styles = StyleSheet.create({
  modes: { marginTop: 18 },
  modesWide: { maxWidth: 420 },
  columns: { flexDirection: "row", gap: 72 },
  column: { flex: 1 },
  about: {
    fontFamily: FONT.medium,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 14,
  },
  lane: {
    fontFamily: FONT.medium,
    fontSize: 18,
    lineHeight: 24,
    marginTop: 24,
  },
  answer: {
    fontFamily: FONT.bold,
    fontSize: 68,
    lineHeight: 80,
    letterSpacing: -2,
    marginBottom: 4,
  },
  answerWide: { fontSize: 104, lineHeight: 112, letterSpacing: -4 },
  sentence: { fontFamily: FONT.medium, fontSize: 20, lineHeight: 27 },
  warning: {
    fontFamily: FONT.bold,
    fontSize: 17,
    lineHeight: 23,
    marginTop: 8,
  },
  detail: {
    fontFamily: FONT.medium,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 8,
  },
  list: { marginTop: 32 },
  listWide: { marginTop: 24 },
  listTitle: {
    fontFamily: FONT.bold,
    fontSize: 20,
    lineHeight: 26,
    marginBottom: 10,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    borderTopWidth: 1,
  },
  itemName: { flex: 1, fontFamily: FONT.medium, fontSize: 18 },
  itemWait: { fontFamily: FONT.bold, fontSize: 18 },
});
