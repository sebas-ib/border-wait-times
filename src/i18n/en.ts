import type { Words } from "./words";

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export const en: Words = {
  language: "Language",
  appTitle: "Border wait times",
  crossingTitle: "Crossing",

  title: "Border wait times",
  border: "Border",
  from: { mexico: "From Mexico", canada: "From Canada" },
  intoUsa: {
    mexico: "From Mexico into the USA",
    canada: "From Canada into the USA",
  },
  howCrossing: "How you're crossing",
  modes: { car: "Car", walk: "Walking", truck: "Truck" },
  search: "Find a crossing or state",
  checked: (age) => `Listed west to east. Checked ${age}.`,
  notRefreshed: (age) => `Couldn't refresh. Last checked ${age}.`,
  noMatch: "No crossings match.",
  silent: "No report right now",
  otherCrossings: "Other crossings",
  regions: {},
  stopHint: "Shows every lane and the average waits",
  longest: "Longest line",
  only: (lane) => `${lane} only`,
  oldReport: "Old report",
  old: (age) => `Old: ${age}`,

  loading: "Loading wait times",
  loadFailed: "Couldn't load wait times. Check your connection and try again.",
  retry: "Try again",

  back: "All crossings",
  hours: (hours) => `Hours: ${hours}`,
  allDay: "24 hours a day",
  notice: "Notice from CBP",
  noticeLanguage: null,
  notListed: "CBP isn't listing this crossing right now.",
  noWaits: "CBP has no wait times for this crossing.",

  standard: "Standard",
  standardLanes: "Standard lanes",
  chooseLane: "Choose your lane",
  laneFor: {
    standard: "No special card or membership needed.",
    ready:
      "Everyone 16 or older needs an RFID card, such as a passport card or a border crossing card.",
    sentri: "Everyone must be a SENTRI member.",
    nexus: "Everyone must be a NEXUS member.",
    fast: "Only for trucks and drivers approved for FAST.",
  },
  laneHint: "Shows the wait for this lane",
  lanesOpen: (n) => plural(n, "lane open", "lanes open"),
  checking: "Checking the usual wait…",
  oldWarning: "This is an old report. The wait may be very different now.",
  noReportNow: "CBP has no report right now.",
  averages: "Average waits today",
  graphHint: "Pick any hour on the graph to see its average wait.",
  now: "now",
  averagesFor: (day) => `CBP averages for ${day} at this time of year.`,
  noUsual: "CBP has no usual waits for this lane today.",
  usualFailed: "The usual waits aren't available right now.",
  days: [
    "Sundays",
    "Mondays",
    "Tuesdays",
    "Wednesdays",
    "Thursdays",
    "Fridays",
    "Saturdays",
  ],

  noWait: "No wait",
  closed: "Closed",
  noData: "No data",
  noReport: "No report",
  usualTag: "usual",
  oldTag: "old",
  latest: (minutes, age) =>
    `${minutes === 0 ? "right now" : "is the wait right now"}${age ? `, reported ${age}` : ""}`,
  usual: (day) => `is usual for ${day} at this hour`,
  wasWait: (_minutes, age) => `was the wait ${age}`,
  lastReport: (age) => `was the last report, ${age ?? "with no time given"}`,
  closedReported: (age) => (age ? `Reported ${age}` : "at the last report"),
  notSent: "CBP hasn't sent a wait time for this lane.",

  justNow: "just now",
  ago: (duration) => `${duration} ago`,
  marked: (time) => `marked ${time}, may be old`,
  // Non-breaking spaces keep each number with its unit.
  duration: (hours, minutes) =>
    [hours && `${hours}\u00a0hr`, (minutes || !hours) && `${minutes}\u00a0min`]
      .filter(Boolean)
      .join(" "),
  hoursLong: (n) => plural(n, "hour", "hours"),
  clock: (hour) => {
    if (hour === 0) return "Midnight";
    if (hour === 12) return "Noon";
    return `${hour % 12} ${hour < 12 ? "AM" : "PM"}`;
  },
  range: (from, to) => `${from} to ${/^\d/.test(to) ? to : to.toLowerCase()}`,

  traffic: "See live traffic",
  trafficNote:
    "Open the map and look for where the red starts. Red means slow or stopped cars, in any lane.",
  trafficIn: (app) => `See live traffic in ${app}`,
  appleNote:
    "Apple Maps shows traffic only in its iPhone and Mac app, not on its website.",
};
