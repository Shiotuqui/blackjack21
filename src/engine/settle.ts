import type { Card } from './cards';
import { type Hand, cardsAreBlackjack, handValue, isBlackjack } from './hand';
import type { HouseRules } from './rules';

export type Outcome = 'blackjack' | 'win' | 'push' | 'lose' | 'bust';
export interface HandResult {
  readonly handIndex: number;
  readonly outcome: Outcome;
  readonly net: number; // payout − stake
}

/** Settles one hand vs the final dealer cards. Blackjack pays 3:2 floored to an integer. */
export function settleHand(h: Hand, dealer: readonly Card[], r: HouseRules, handIndex = 0): HandResult {
  const p = handValue(h.cards).total;
  const dealerBj = cardsAreBlackjack(dealer);
  const playerBj = isBlackjack(h);
  if (p > 21) return { handIndex, outcome: 'bust', net: -h.bet };
  if (playerBj && dealerBj) return { handIndex, outcome: 'push', net: 0 };
  if (playerBj) return { handIndex, outcome: 'blackjack', net: Math.floor(h.bet * r.blackjackPayout) };
  if (dealerBj) return { handIndex, outcome: 'lose', net: -h.bet };
  const d = handValue(dealer).total;
  if (d > 21 || p > d) return { handIndex, outcome: 'win', net: h.bet };
  if (p === d) return { handIndex, outcome: 'push', net: 0 };
  return { handIndex, outcome: 'lose', net: -h.bet };
}

/** Insurance pays 2:1 when the dealer has blackjack, else the side bet is lost. */
export function settleInsurance(insuranceBet: number, dealerBlackjack: boolean): number {
  if (insuranceBet <= 0) return 0;
  return dealerBlackjack ? insuranceBet * 2 : -insuranceBet;
}
