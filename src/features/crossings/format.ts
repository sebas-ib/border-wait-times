import type { Colors } from "@/hooks/use-colors";

import type { Border, Crossing, Lane, TravelMode } from "./types";

export const MODES: { mode: TravelMode; label: string }[] = [
  { mode: "car", label: "Car" },
  { mode: "walk", label: "Walking" },
  { mode: "truck", label: "Truck" },
];

const OLD_READING_MINUTES = 120;

export function laneName(lane: Lane, border: Border): string {
  switch (lane.kind) {
    case "standard":
      return "Standard";
    case "ready":
      return "Ready";
    case "fast":
      return "FAST";
    case "trusted":
      return border === "canada" ? "NEXUS" : "SENTRI";
  }
}

export function laneWait(lane: Lane): string {
  if (lane.status === "closed") return "Closed";
  if (lane.status !== "open" || lane.delayMinutes === null) return "No data";
  if (lane.delayMinutes === 0) return "No wait";
  return formatMinutes(lane.delayMinutes);
}

export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const minutes = total % 60;
  return `${Math.floor(total / 60)} hr${minutes ? ` ${minutes} min` : ""}`;
}

export function waitColor(lane: Lane, colors: Colors): string {
  if (lane.status !== "open" || lane.delayMinutes === null) return colors.muted;
  if (lane.delayMinutes <= 15) return colors.clear;
  return lane.delayMinutes <= 45 ? colors.moderate : colors.heavy;
}

export function direction(border: Border): string {
  return border === "mexico" ? "Mexico → USA" : "Canada → USA";
}

export function formatHour(hour: number): string {
  if (hour === 0) return "Midnight";
  if (hour === 12) return "Noon";
  return `${hour % 12} ${hour < 12 ? "AM" : "PM"}`;
}

/** The top of a chart axis: a round number whose half is also round. */
export function chartMax(highest: number): number {
  return (
    [10, 20, 40, 60, 80, 120, 160].find((top) => highest <= top) ??
    Math.ceil(highest / 60) * 60
  );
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

export function formatAge(from: number, now: number): string {
  const minutes = Math.max(0, Math.floor((now - from) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.floor(minutes / 60)} hr ${minutes % 60} min ago`;
}

/** Describes a crossing's least trustworthy reading, so an old one is never hidden. */
export function readingSummary(
  crossing: Crossing,
  now: number,
): { text: string; warn: boolean } | null {
  const read = crossing.lanes.filter(
    (l) => l.status === "open" && l.reportedLabel,
  );
  if (read.length === 0) return null;

  const undated = read.find((l) => l.reportedAt === null);
  if (undated)
    return {
      text: `Marked ${undated.reportedLabel}, may be out of date`,
      warn: true,
    };

  const oldest = Math.min(...read.map((l) => l.reportedAt ?? now));
  return {
    text: `Reported ${formatAge(oldest, now)}`,
    warn: now - oldest >= OLD_READING_MINUTES * 60_000,
  };
}
