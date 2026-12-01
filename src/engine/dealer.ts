import type { Card } from './cards';
import { handValue } from './hand';
import type { HouseRules } from './rules';

/** Dealer draws below 17; on soft 17 only when H17. */
export function dealerShouldHit(dealer: readonly Card[], r: HouseRules): boolean {
  const v = handValue(dealer);
  if (v.total < 17) return true;
  return v.total === 17 && v.soft && r.dealerHitsSoft17;
}
