import { pairRank } from './hand';
import type { RoundState } from './round';
import type { HouseRules } from './rules';

export type Action = 'hit' | 'stand' | 'double' | 'split';

/** Legal actions for the active hand; [] unless phase is playerTurn. */
export function allowedActions(s: RoundState, r: HouseRules): readonly Action[] {
  if (s.phase !== 'playerTurn') return [];
  const hand = s.hands[s.activeHand];
  if (!hand || hand.done) return [];
  const out: Action[] = [];
  if (!(hand.splitAces && !r.hitSplitAces)) out.push('hit');
  out.push('stand');
  if (
    hand.cards.length === 2 &&
    !hand.splitAces &&
    s.bankroll >= hand.bet &&
    (!hand.fromSplit || r.doubleAfterSplit)
  )
    out.push('double');
  if (
    pairRank(hand) !== null &&
    s.hands.length < r.maxSplitHands &&
    s.bankroll >= hand.bet &&
    !(hand.splitAces && !r.resplitAces)
  )
    out.push('split');
  return out;
}

/** Deal allowed: betting phase, integer bet within table limits and bankroll. */
export function canDeal(s: RoundState, bet: number, r: HouseRules): boolean {
  return (
    s.phase === 'betting' &&
    Number.isInteger(bet) &&
    bet >= r.minBet &&
    bet <= r.maxBet &&
    bet <= s.bankroll
  );
}

/** Human-readable reason Deal is disabled, or null when dealing is allowed. */
export function dealBlockReason(bankroll: number, bet: number, r: HouseRules): string | null {
  if (bet <= 0) return 'Tap a chip to place a bet';
  if (bet < r.minBet) return `Minimum bet is ${r.minBet}`;
  if (bet > r.maxBet) return `Maximum bet is ${r.maxBet}`;
  if (bet > bankroll) return 'Bet is more than your bankroll';
  return null;
}
