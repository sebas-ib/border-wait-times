import type {
  Crossing,
  Lane,
  LaneKind,
  LaneStatus,
  RawCrossing,
  RawLane,
  TravelMode,
} from "./types";

/** Tidier names for entries the feed shouts or repeats, keyed by port number. */
const NAME_OVERRIDES: Record<
  string,
  Partial<Pick<Crossing, "portName" | "crossingName">>
> = {
  "230106": { crossingName: "" },
  "231002": { portName: "Roma, Texas", crossingName: "" },
  "240104": { portName: "Ysleta" },
  "240215": {
    portName: "Bridge of the Americas",
    crossingName: "Cargo Facility",
  },
  "240301": { crossingName: "" },
  "240801": { crossingName: "" },
  l24501: { crossingName: "" },
};

const MAX_MINUTES_AHEAD = 60;
const HOUR_MS = 3_600_000;
/** Lets the phone's clock run a little slow without being taken for another time zone. */
const CLOCK_SLACK_MS = 5 * 60_000;

export function normalizeCrossings(
  raw: RawCrossing[],
  fetchedAt: number,
): Crossing[] {
  return raw.map((item) => normalizeCrossing(item, fetchedAt));
}

function normalizeCrossing(raw: RawCrossing, fetchedAt: number): Crossing {
  const clock = portClockOffset(raw.date, raw.time, fetchedAt);
  const lane = (mode: TravelMode, kind: LaneKind, value?: RawLane) =>
    normalizeLane(mode, kind, value, raw.time, fetchedAt - (clock?.lagMs ?? 0));

  return {
    id: raw.port_number,
    border: raw.border === "Canadian Border" ? "canada" : "mexico",
    portName: raw.port_name.trim(),
    crossingName: raw.crossing_name?.trim() ?? "",
    hours: raw.hours?.trim() ?? "",
    notice: raw.construction_notice?.trim() ?? "",
    clockOffsetMs: clock?.offsetMs ?? null,
    lanes: [
      lane("car", "standard", raw.passenger_vehicle_lanes?.standard_lanes),
      lane("car", "ready", raw.passenger_vehicle_lanes?.ready_lanes),
      lane("car", "trusted", raw.passenger_vehicle_lanes?.NEXUS_SENTRI_lanes),
      lane("walk", "standard", raw.pedestrian_lanes?.standard_lanes),
      lane("walk", "ready", raw.pedestrian_lanes?.ready_lanes),
      lane("truck", "standard", raw.commercial_vehicle_lanes?.standard_lanes),
      lane("truck", "fast", raw.commercial_vehicle_lanes?.FAST_lanes),
    ],
    ...NAME_OVERRIDES[raw.port_number],
  };
}

function normalizeLane(
  mode: TravelMode,
  kind: LaneKind,
  raw: RawLane | undefined,
  portTime: string | undefined,
  /** When it was `portTime`. */
  writtenAt: number,
): Lane {
  const reportedLabel = raw?.update_time?.trim().replace(/^At /, "") || null;
  const age = readingAgeMinutes(reportedLabel, portTime);
  return {
    mode,
    kind,
    status: parseStatus(raw?.operational_status),
    delayMinutes: parseCount(raw?.delay_minutes),
    lanesOpen: parseCount(raw?.lanes_open),
    reportedLabel,
    reportedAt: age === null ? null : writtenAt - age * 60_000,
  };
}

/**
 * The feed's time is when CBP last wrote the feed, which can be many minutes ago. Every port is a
 * whole number of hours from UTC, so whatever is left over is how far behind the feed is.
 */
function portClockOffset(
  date = "",
  time = "",
  fetchedAt: number,
): { offsetMs: number; lagMs: number } | null {
  const day = date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const clock = time.match(/^(\d{1,2}):(\d{2})/);
  if (!day || !clock) return null;
  const written = Date.UTC(+day[3], +day[1] - 1, +day[2], +clock[1], +clock[2]);
  const behind = written - fetchedAt;
  const offsetMs = Math.ceil((behind - CLOCK_SLACK_MS) / HOUR_MS) * HOUR_MS;
  return { offsetMs, lagMs: Math.max(0, offsetMs - behind) };
}

function parseStatus(value = ""): LaneStatus {
  switch (value.trim().toLowerCase()) {
    case "delay":
    case "no delay":
      return "open";
    case "lanes closed":
      return "closed";
    case "update pending":
      return "pending";
    default:
      return "unavailable";
  }
}

function parseCount(value = ""): number | null {
  return /^\d+$/.test(value.trim()) ? Number(value) : null;
}

/**
 * The feed gives a time without a date. CBP marks new readings with the coming hour, so one that
 * is slightly ahead of the port's own clock is new. Further ahead, it may be from yesterday or
 * simply mislabeled, so its age is unknown.
 */
function readingAgeMinutes(
  label: string | null,
  portTime?: string,
): number | null {
  const reading = label?.match(
    /^(?:(\d{1,2}):(\d{2}) (am|pm)|(noon|midnight))\b/i,
  );
  const clock = portTime?.match(/^(\d{1,2}):(\d{2})/);
  if (!reading || !clock) return null;

  const [, hour, minute, period, word] = reading;
  const readingMinutes = word
    ? word.toLowerCase() === "noon"
      ? 12 * 60
      : 0
    : ((Number(hour) % 12) + (period.toLowerCase() === "pm" ? 12 : 0)) * 60 +
      Number(minute);
  const age = Number(clock[1]) * 60 + Number(clock[2]) - readingMinutes;
  return age >= -MAX_MINUTES_AHEAD ? Math.max(0, age) : null;
}
