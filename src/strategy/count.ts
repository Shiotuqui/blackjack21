import type { Rank } from '../engine/cards';
import type { UiEvent } from '../engine/round';
import type { CountSnapshot, CountState } from './types';

export const INITIAL_COUNT: CountState = { running: 0, seen: 0 };

/** Hi-Lo: 2–6 +1, 7–9 0, 10–A −1. */
export function hiLoTag(rank: Rank): -1 | 0 | 1 {
  switch (rank) {
    case '2': case '3': case '4': case '5': case '6': return 1;
    case '7': case '8': case '9': return 0;
    default: return -1;
  }
}

/** Counts face-up cardDealt and holeRevealed events (hole card only once revealed). */
export function applyEvents(c: CountState, events: readonly UiEvent[]): CountState {
  let { running, seen } = c;
  for (const e of events) {
    if (e.type === 'cardDealt' && e.faceUp) { running += hiLoTag(e.card.rank); seen++; }
    else if (e.type === 'holeRevealed') { running += hiLoTag(e.card.rank); seen++; }
  }
  return running === c.running && seen === c.seen ? c : { running, seen };
}

export function decksRemaining(remaining: number): number {
  return Math.max(remaining / 52, 0.25);
}

/** True count = running ÷ decks remaining (unrounded; UI shows 1 decimal, betting floors). */
export function trueCount(running: number, remaining: number): number {
  return running / decksRemaining(remaining);
}

export function snapshot(c: CountState, remaining: number): CountSnapshot {
  return { running: c.running, trueCount: trueCount(c.running, remaining), decksRemaining: remaining / 52 };
}
