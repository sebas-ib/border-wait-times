import type { LaneKind, TravelMode } from "./types";

// Undocumented: this is the data behind the "Historical" page on bwt.cbp.gov.
// Everything here may stop working, so callers must cope with there being no history.
const API = "https://bwt.cbp.gov/api";
const TIMEOUT_MS = 15_000;

const MODE_CODES: Record<TravelMode, string> = {
  car: "POV",
  walk: "PED",
  truck: "COV",
};

const FIELDS: Record<TravelMode, Partial<Record<LaneKind, string>>> = {
  car: {
    standard: "pv_time_avg",
    ready: "pv_ready_lanes_time_avg",
    trusted: "xpv_time_avg",
  },
  walk: { standard: "ped_time_avg", ready: "ped_ready_lanes_time_avg" },
  truck: { standard: "cv_time_avg", fast: "xcv_time_avg" },
};

/** Average minutes for each hour, 0 to 23. null means CBP has no entry, usually when closed. */
export type HourlyWaits = (number | null)[];
export type DayHistory = Partial<Record<LaneKind, HourlyWaits>>;
export type HistoryQuery = {
  id: string;
  mode: TravelMode;
  /** 1 to 12 */
  month: number;
  /** 0 is Sunday, as in JavaScript dates. */
  weekday: number;
};

export function parseDayHistory(
  raw: unknown,
  mode: TravelMode,
  weekday: number,
): DayHistory {
  const rows = (raw as { wait_times?: unknown } | null)?.wait_times;
  if (!Array.isArray(rows)) return {};
  const day = String(cbpDay(weekday));
  const today = (rows as Record<string, string>[]).filter(
    (row) => row.bwt_day === day,
  );

  const history: DayHistory = {};
  for (const [kind, field] of Object.entries(FIELDS[mode])) {
    const hours: HourlyWaits = Array(24).fill(null);
    for (const row of today) {
      const hour = Number(row.time_slot);
      const minutes = Number.parseInt(row[field], 10);
      if (hour >= 0 && hour < 24 && minutes >= 0) hours[hour] = minutes;
    }
    // CBP sends zeros for lanes a crossing doesn't have, so an all-zero day tells us nothing.
    if (hours.some((minutes) => minutes)) history[kind as LaneKind] = hours;
  }
  return history;
}

/** CBP numbers weekdays from Monday = 0. */
function cbpDay(weekday: number): number {
  return (weekday + 6) % 7;
}

async function getJson(path: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API}/${path}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`CBP returned status ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

let historyIds: Promise<Map<string, string>> | null = null;

/** History uses longer IDs that end in the live feed's port number. */
function getHistoryIds(): Promise<Map<string, string>> {
  historyIds ??= getJson("bwtmodern/crossingslist")
    .then((raw) => {
      const list = (raw as { portCrossings: { bwtId: string }[] })
        .portCrossings;
      return new Map(list.map(({ bwtId }) => [bwtId.slice(-6), bwtId]));
    })
    .catch((error: unknown) => {
      historyIds = null;
      throw error;
    });
  return historyIds;
}

const cache = new Map<string, Promise<DayHistory>>();

export function historyKey({ id, mode, month, weekday }: HistoryQuery): string {
  return [id, mode, month, weekday].join("/");
}

/** Averages barely change, so each one is requested once per app launch. */
export function fetchDayHistory(query: HistoryQuery): Promise<DayHistory> {
  const key = historyKey(query);
  let request = cache.get(key);
  if (!request) {
    request = loadDayHistory(query).catch((error: unknown) => {
      cache.delete(key);
      throw error;
    });
    cache.set(key, request);
  }
  return request;
}

async function loadDayHistory({
  id,
  mode,
  month,
  weekday,
}: HistoryQuery): Promise<DayHistory> {
  const historyId = (await getHistoryIds()).get(id);
  if (!historyId) return {};
  const raw = await getJson(
    `historicalwaittimes/${historyId}/${MODE_CODES[mode]}/GEN/${month}/${cbpDay(weekday)}`,
  );
  return parseDayHistory(raw, mode, weekday);
}
