import { isFresh } from "./format";
import type { HourlyWaits } from "./history";
import type { Lane } from "./types";

/**
 * What we can say about a lane now. CBP's reported wait always wins, however old it is, and what
 * is usual at this hour only stands in when there is no report at all.
 */
export type WaitNow =
  | { source: "latest" | "usual" | "old"; minutes: number }
  | { source: "closed" | "unknown"; minutes: null };

export function waitNow(
  lane: Lane,
  hours: HourlyWaits | undefined,
  hour: number,
  now: number,
): WaitNow {
  if (lane.status === "open" && lane.delayMinutes !== null) {
    return {
      source: isFresh(lane, now) ? "latest" : "old",
      minutes: lane.delayMinutes,
    };
  }
  if (lane.status === "closed") return { source: "closed", minutes: null };
  const usual = hours?.[hour] ?? null;
  return usual === null
    ? { source: "unknown", minutes: null }
    : { source: "usual", minutes: usual };
}
