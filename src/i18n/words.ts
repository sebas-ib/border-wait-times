import type { Border, TravelMode } from "@/features/crossings/types";

/** Everything the app says. TypeScript reports any language that is missing something. */
export type Words = {
  language: string;
  appTitle: string;
  crossingTitle: string;

  title: string;
  border: string;
  from: Record<Border, string>;
  intoUsa: Record<Border, string>;
  howCrossing: string;
  modes: Record<TravelMode, string>;
  search: string;
  checked: (age: string) => string;
  notRefreshed: (age: string) => string;
  noMatch: string;
  silent: string;
  otherCrossings: string;
  /** States whose names differ from English. */
  regions: Record<string, string>;
  stopHint: string;
  longest: string;
  only: (lane: string) => string;
  oldReport: string;
  old: (age: string) => string;

  loading: string;
  loadFailed: string;
  retry: string;

  back: string;
  hours: (hours: string) => string;
  allDay: string;
  notice: string;
  /** Says that CBP's own notices are in English, where that needs saying. */
  noticeLanguage: string | null;
  notListed: string;
  noWaits: string;

  standard: string;
  standardLanes: string;
  chooseLane: string;
  /** Who may use each lane. */
  laneFor: Record<"standard" | "ready" | "sentri" | "nexus" | "fast", string>;
  laneHint: string;
  lanesOpen: (count: number) => string;
  checking: string;
  oldWarning: string;
  noReportNow: string;
  averages: string;
  graphHint: string;
  now: string;
  averagesFor: (day: string) => string;
  noUsual: string;
  usualFailed: string;
  /** From Sunday, worded to fit `averagesFor` and `usual`. */
  days: string[];

  noWait: string;
  closed: string;
  noData: string;
  noReport: string;
  /** Shown under a wait that isn't a current one. */
  usualTag: string;
  oldTag: string;
  /** These follow the big wait and finish its sentence. */
  latest: (minutes: number, age: string | null) => string;
  usual: (day: string) => string;
  wasWait: (minutes: number, age: string) => string;
  lastReport: (age: string | null) => string;
  closedReported: (age: string | null) => string;
  notSent: string;

  justNow: string;
  ago: (duration: string) => string;
  marked: (time: string) => string;
  duration: (hours: number, minutes: number) => string;
  hoursLong: (hours: number) => string;
  clock: (hour: number) => string;
  range: (from: string, to: string) => string;

  traffic: string;
  trafficNote: string;
  trafficIn: (app: string) => string;
  appleNote: string;
};
