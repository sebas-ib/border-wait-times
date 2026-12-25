export type Border = "mexico" | "canada";
export type TravelMode = "car" | "walk" | "truck";
export type LaneKind = "standard" | "ready" | "trusted" | "fast";
export type LaneStatus = "open" | "closed" | "pending" | "unavailable";

export type Lane = {
  mode: TravelMode;
  kind: LaneKind;
  status: LaneStatus;
  /** null means CBP gave no reading. It does not mean there is no wait. */
  delayMinutes: number | null;
  lanesOpen: number | null;
  /** The feed's own wording, such as "2:00 pm EST". */
  reportedLabel: string | null;
  /** Epoch milliseconds, or null when the feed's time can't be dated reliably. */
  reportedAt: number | null;
};

export type Crossing = {
  id: string;
  border: Border;
  portName: string;
  /** Empty when the port has a single, unnamed crossing. */
  crossingName: string;
  hours: string;
  notice: string;
  /** Add to an epoch time, then read it as UTC, to get the port's local time. */
  clockOffsetMs: number | null;
  lanes: Lane[];
};

export type RawLane = {
  update_time?: string;
  operational_status?: string;
  delay_minutes?: string;
  lanes_open?: string;
};

export type RawCrossing = {
  port_number: string;
  border: string;
  port_name: string;
  crossing_name?: string;
  hours?: string;
  /** Local date at the port, as "MM/DD/YYYY". */
  date?: string;
  /** Local wall-clock time at the port, as "HH:mm:ss". */
  time?: string;
  construction_notice?: string;
  passenger_vehicle_lanes?: {
    standard_lanes?: RawLane;
    NEXUS_SENTRI_lanes?: RawLane;
    ready_lanes?: RawLane;
  };
  pedestrian_lanes?: { standard_lanes?: RawLane; ready_lanes?: RawLane };
  commercial_vehicle_lanes?: { standard_lanes?: RawLane; FAST_lanes?: RawLane };
};
