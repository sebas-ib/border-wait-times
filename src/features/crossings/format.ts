import type { Words } from "@/i18n/words";

import type { Border, Crossing, Lane, TravelMode } from "./types";

export const MODES: TravelMode[] = ["car", "walk", "truck"];

const OLD_READING_MINUTES = 120;

export function laneName(lane: Lane, border: Border, words: Words): string {
  switch (lane.kind) {
    case "standard":
      return words.standard;
    // CBP's names for its programs, which are the same on the signs in every language.
    case "ready":
      return "Ready Lane";
    case "fast":
      return "FAST";
    case "trusted":
      return border === "canada" ? "NEXUS" : "SENTRI";
  }
}

export function laneWait(lane: Lane, words: Words): string {
  if (lane.status === "closed") return words.closed;
  if (lane.status !== "open" || lane.delayMinutes === null) return words.noData;
  return shortWait(lane.delayMinutes, words);
}

export function shortWait(minutes: number, words: Words): string {
  return minutes === 0 ? words.noWait : formatMinutes(minutes, words);
}

const formatMinutes = (total: number, words: Words) =>
  words.duration(Math.floor(total / 60), total % 60);

/** For large type: "1 hour" and "54 min", each on its own line. */
export function spellWait(total: number, words: Words): string {
  if (total === 0) return words.noWait;
  if (total < 60) return `${total} min`;
  const hours = words.hoursLong(Math.floor(total / 60));
  const minutes = total % 60;
  return minutes ? `${hours}\n${minutes} min` : hours;
}

/** The feed's opening hours, such as "6 am-Midnight", or its own wording when it isn't a range. */
export function openingHours(hours: string, words: Words): string {
  if (/^24 hrs\/day$/i.test(hours)) return words.allDay;
  const [from, to, ...rest] = hours.split("-").map(parseHour);
  if (from == null || to == null || rest.length > 0) return hours;
  return words.range(words.clock(from), words.clock(to));
}

function parseHour(text: string): number | null {
  const time = text.trim().toLowerCase();
  if (time === "midnight") return 0;
  if (time === "noon") return 12;
  const match = time.match(/^(\d{1,2}) (am|pm)$/);
  return match && (Number(match[1]) % 12) + (match[2] === "pm" ? 12 : 0);
}

/** The time at the port, falling back to the phone's own time. */
export function portClock(crossing: Crossing, now: number) {
  if (crossing.clockOffsetMs === null) {
    const local = new Date(now);
    return {
      hour: local.getHours(),
      weekday: local.getDay(),
      month: local.getMonth() + 1,
    };
  }
  const local = new Date(now + crossing.clockOffsetMs);
  return {
    hour: local.getUTCHours(),
    weekday: local.getUTCDay(),
    month: local.getUTCMonth() + 1,
  };
}

export function formatAge(from: number, now: number, words: Words): string {
  const minutes = Math.max(0, Math.floor((now - from) / 60_000));
  return minutes < 1 ? words.justNow : words.ago(formatMinutes(minutes, words));
}

/** Whether a reading is recent enough to call it the wait right now. */
export function isFresh(lane: Lane, now: number): boolean {
  return (
    lane.reportedAt !== null &&
    now - lane.reportedAt < OLD_READING_MINUTES * 60_000
  );
}

/** When a reading was taken, or null when CBP gave no time. */
export function readingAge(
  lane: Lane,
  now: number,
  words: Words,
): string | null {
  if (lane.reportedAt !== null) return formatAge(lane.reportedAt, now, words);
  return lane.reportedLabel && words.marked(lane.reportedLabel);
}
