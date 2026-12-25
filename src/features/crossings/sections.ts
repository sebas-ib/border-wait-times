import type { Border, Crossing } from "./types";

export type BorderFilter = "all" | Border;
export type CrossingSection = { key: string; title: string; data: Crossing[] };

export const NO_READINGS_KEY = "no-readings";

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Groups crossings by port, with those that report nothing at all collected at the end. */
export function buildSections(
  crossings: Crossing[],
  filter: BorderFilter,
  search: string,
): CrossingSection[] {
  const words = fold(search).split(/\s+/).filter(Boolean);
  const ports = new Map<string, CrossingSection>();
  const silent: Crossing[] = [];

  for (const crossing of crossings) {
    if (filter !== "all" && crossing.border !== filter) continue;
    const name = fold(`${crossing.portName} ${crossing.crossingName}`);
    if (!words.every((word) => name.includes(word))) continue;

    if (
      crossing.lanes.every(
        (l) => l.status === "pending" || l.status === "unavailable",
      )
    ) {
      silent.push(crossing);
      continue;
    }
    const key = `${crossing.border}:${crossing.portName}`;
    const section = ports.get(key);
    if (section) section.data.push(crossing);
    else ports.set(key, { key, title: crossing.portName, data: [crossing] });
  }

  const sections = [...ports.values()].sort((a, b) =>
    a.title.localeCompare(b.title),
  );
  if (silent.length > 0) {
    silent.sort((a, b) => a.portName.localeCompare(b.portName));
    sections.push({
      key: NO_READINGS_KEY,
      title: "No current readings",
      data: silent,
    });
  }
  return sections;
}
