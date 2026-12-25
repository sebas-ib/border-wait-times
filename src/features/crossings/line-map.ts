import type { Words } from "@/i18n/words";

import { isFresh } from "./format";
import { REGIONS } from "./regions";
import type { Border, Crossing, Lane, TravelMode } from "./types";

export type Stop = { crossing: Crossing; lane: Lane; longest: boolean };
export type Stretch = { name: string; stops: Stop[] };
export type LineMap = { stretches: Stretch[]; silent: Crossing[] };

/** Short waits aren't worth pointing out, even when they are the longest around. */
const LONG_WAIT_MINUTES = 15;

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** The lane a crossing is summed up by: standard, unless only another one is open. */
export function mainLane(
  crossing: Crossing,
  mode: TravelMode,
): Lane | undefined {
  const lanes = crossing.lanes.filter(
    (l) => l.mode === mode && l.status !== "unavailable",
  );
  return (
    lanes.find((l) => l.status === "open" && l.delayMinutes !== null) ??
    lanes.find((l) => l.status === "closed") ??
    lanes[0]
  );
}

/** One border from west to east, split by state. Crossings with nothing to say come separately. */
export function buildLineMap(
  crossings: Crossing[],
  border: Border,
  mode: TravelMode,
  search: string,
  now: number,
  words: Words,
): LineMap {
  const terms = fold(search).split(/\s+/).filter(Boolean);
  const regions = REGIONS.filter((region) => region.border === border);
  const known = new Set(regions.flatMap((region) => region.ids));
  const here = crossings.filter((c) => c.border === border);
  const others = here.filter((c) => !known.has(c.id)).map((c) => c.id);
  const byId = new Map(here.map((c) => [c.id, c]));

  const stretches: Stretch[] = [];
  const silent: Crossing[] = [];
  for (const region of [
    ...regions,
    { name: words.otherCrossings, ids: others },
  ]) {
    const name = words.regions[region.name] ?? region.name;
    const stops: Stop[] = [];
    for (const id of region.ids) {
      const crossing = byId.get(id);
      const lane = crossing && mainLane(crossing, mode);
      if (!crossing || !lane) continue;
      const text = fold(
        `${crossing.portName} ${crossing.crossingName} ${name} ${region.name}`,
      );
      if (!terms.every((term) => text.includes(term))) continue;
      if (lane.status === "pending") silent.push(crossing);
      else stops.push({ crossing, lane, longest: false });
    }
    if (stops.length > 0) stretches.push({ name, stops });
  }

  const current = stretches
    .flatMap((stretch) => stretch.stops)
    .filter(({ lane }) => lane.status === "open" && isFresh(lane, now));
  const top = Math.max(0, ...current.map(({ lane }) => lane.delayMinutes ?? 0));
  if (top >= LONG_WAIT_MINUTES) {
    for (const stop of current) stop.longest = stop.lane.delayMinutes === top;
  }
  return { stretches, silent };
}
