import type { Border, Crossing, Lane } from './types';

const OLD_READING_MINUTES = 120;

export function laneName(lane: Lane, border: Border): string {
  switch (lane.kind) {
    case 'standard':
      return 'Standard';
    case 'ready':
      return 'Ready';
    case 'fast':
      return 'FAST';
    case 'trusted':
      return border === 'canada' ? 'NEXUS' : 'SENTRI';
  }
}

export function laneWait(lane: Lane): string {
  if (lane.status === 'closed') return 'Closed';
  if (lane.status !== 'open' || lane.delayMinutes === null) return 'No data';
  if (lane.delayMinutes === 0) return 'No wait';
  if (lane.delayMinutes < 60) return `${lane.delayMinutes} min`;
  const minutes = lane.delayMinutes % 60;
  return `${Math.floor(lane.delayMinutes / 60)} hr${minutes ? ` ${minutes} min` : ''}`;
}

export function formatAge(from: number, now: number): string {
  const minutes = Math.max(0, Math.floor((now - from) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.floor(minutes / 60)} hr ${minutes % 60} min ago`;
}

/** Describes a crossing's least trustworthy reading, so an old one is never hidden. */
export function readingSummary(
  crossing: Crossing,
  now: number,
): { text: string; warn: boolean } | null {
  const read = crossing.lanes.filter((l) => l.status === 'open' && l.reportedLabel);
  if (read.length === 0) return null;

  const undated = read.find((l) => l.reportedAt === null);
  if (undated) return { text: `Marked ${undated.reportedLabel}, may be out of date`, warn: true };

  const oldest = Math.min(...read.map((l) => l.reportedAt ?? now));
  return {
    text: `Reported ${formatAge(oldest, now)}`,
    warn: now - oldest >= OLD_READING_MINUTES * 60_000,
  };
}
