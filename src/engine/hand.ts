import { type Card, rankValue } from './cards';

export interface Hand {
  readonly cards: readonly Card[];
  readonly bet: number; // includes the double
  readonly doubled: boolean;
  readonly fromSplit: boolean;
  readonly splitAces: boolean;
  readonly done: boolean;
}
export interface HandValue {
  readonly total: number;
  readonly soft: boolean; // an ace counts as 11
}
export type PairKey = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'A';

export function handValue(cards: readonly Card[]): HandValue {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    if (c.rank === 'A') {
      aces++;
      total += 1;
    } else total += rankValue(c.rank);
  }
  const soft = aces > 0 && total + 10 <= 21;
  return { total: soft ? total + 10 : total, soft };
}

export function isBlackjack(hand: Hand): boolean {
  return !hand.fromSplit && hand.cards.length === 2 && handValue(hand.cards).total === 21;
}

export function cardsAreBlackjack(cards: readonly Card[]): boolean {
  return cards.length === 2 && handValue(cards).total === 21;
}

export function isBust(cards: readonly Card[]): boolean {
  return handValue(cards).total > 21;
}

export function pairRank(hand: Hand): PairKey | null {
  if (hand.cards.length !== 2) return null;
  const [a, b] = hand.cards as readonly [Card, Card];
  const va = rankValue(a.rank);
  if (va !== rankValue(b.rank)) return null;
  if (a.rank === 'A') return 'A';
  return String(va) as PairKey;
}

export function newHand(cards: readonly Card[], bet: number, fromSplit = false, splitAces = false): Hand {
  return { cards, bet, doubled: false, fromSplit, splitAces, done: false };
}
