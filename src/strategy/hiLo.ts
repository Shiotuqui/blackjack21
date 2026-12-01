import { basicStrategy } from './basic';
import type { Strategy } from './types';

/** Hi-Lo bet ramp: TC (floored) ≤ 1 → 1, 2 → 2, 3 → 4, 4 → 6, ≥ 5 → 8 units. */
export function hiLoUnits(tc: number): number {
  const t = Math.floor(tc);
  if (t <= 1) return 1;
  if (t === 2) return 2;
  if (t === 3) return 4;
  if (t === 4) return 6;
  return 8;
}

export const hiLoStrategy: Strategy = {
  id: 'hiLo',
  name: 'Hi-Lo count, 1–8 spread',
  decide: basicStrategy.decide,
  betUnits: (ctx) => hiLoUnits(ctx.count.trueCount),
  takeInsurance: (ctx) => ctx.count.trueCount >= 3,
};
