export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
export type Suit = 'S' | 'H' | 'D' | 'C';
export interface Card {
  readonly code: string;
  readonly rank: Rank;
  readonly suit: Suit;
  readonly image?: string;
}

const RANK_CHARS: Record<string, Rank> = {
  A: 'A', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
  '0': '10', J: 'J', Q: 'Q', K: 'K',
};
const SUITS: readonly Suit[] = ['S', 'H', 'D', 'C'];
const RANK_CODES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'J', 'Q', 'K'] as const;

/** Deck of Cards API code → Card. '0H' is the ten of hearts. Throws on jokers / invalid codes. */
export function cardFromCode(code: string, image?: string): Card {
  const c = code.toUpperCase();
  if (c.length !== 2) throw new Error(`Invalid card code: ${code}`);
  const rank = RANK_CHARS[c[0] as string];
  const suit = c[1] as Suit;
  if (!rank || !SUITS.includes(suit)) throw new Error(`Invalid card code: ${code}`);
  return image ? { code: c, rank, suit, image } : { code: c, rank, suit };
}

/** A → 11, J/Q/K → 10. */
export function rankValue(rank: Rank): number {
  if (rank === 'A') return 11;
  if (rank === 'J' || rank === 'Q' || rank === 'K') return 10;
  return Number(rank);
}

/** 52 × decks API-style codes, unshuffled. */
export function shoeCodes(decks: number): string[] {
  const out: string[] = [];
  for (let d = 0; d < decks; d++)
    for (const s of SUITS) for (const r of RANK_CODES) out.push(`${r}${s}`);
  return out;
}

const RANK_NAMES: Record<Rank, string> = {
  A: 'Ace', '2': 'Two', '3': 'Three', '4': 'Four', '5': 'Five', '6': 'Six', '7': 'Seven',
  '8': 'Eight', '9': 'Nine', '10': 'Ten', J: 'Jack', Q: 'Queen', K: 'King',
};
const SUIT_NAMES: Record<Suit, string> = { S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs' };

/** "King of Spades" — for alt text and aria-live announcements. */
export function cardName(card: Card): string {
  return `${RANK_NAMES[card.rank]} of ${SUIT_NAMES[card.suit]}`;
}
