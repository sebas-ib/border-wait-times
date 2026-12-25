import { normalizeCrossings } from "./normalize";
import type { Crossing, RawCrossing } from "./types";

const WAIT_TIMES_URL = "https://bwt.cbp.gov/api/waittimes";
const TIMEOUT_MS = 15_000;

export type CrossingsSnapshot = { crossings: Crossing[]; fetchedAt: number };

export async function fetchCrossings(): Promise<CrossingsSnapshot> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(WAIT_TIMES_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`CBP returned status ${response.status}`);
    const raw: unknown = await response.json();
    if (!Array.isArray(raw) || raw.length === 0)
      throw new Error("CBP returned no crossings");
    const fetchedAt = Date.now();
    return {
      crossings: normalizeCrossings(raw as RawCrossing[], fetchedAt),
      fetchedAt,
    };
  } finally {
    clearTimeout(timeout);
  }
}
