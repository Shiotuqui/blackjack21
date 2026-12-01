import { type Card, cardFromCode, shoeCodes } from '../engine/cards';
import { mulberry32, shuffleInPlace } from './rng';
import { type SyncShoe, ShoeError, pastCutCard } from './types';

/** Offline / simulation shoe: seeded (deterministic) or stacked (exact order, for tests). */
export class LocalShoe implements SyncShoe {
  readonly kind = 'local' as const;
  readonly decks: number;
  readonly total: number;
  private cards: Card[] = [];
  private pos = 0;
  private readonly rng: () => number;
  private readonly stack: readonly string[] | undefined;
  private readonly base: Card[];

  constructor(o: { decks: number; seed?: number; stack?: readonly string[] }) {
    this.decks = o.decks;
    this.stack = o.stack;
    this.rng = mulberry32(o.seed ?? Math.floor(Math.random() * 2 ** 32));
    this.base = shoeCodes(o.decks).map((c) => cardFromCode(c));
    this.total = o.stack ? o.stack.length : this.base.length;
    this.shuffleSync();
  }

  get remaining(): number {
    return this.cards.length - this.pos;
  }

  init(): Promise<void> {
    return Promise.resolve();
  }

  drawSync(n: number): Card[] {
    if (n > this.remaining) throw new ShoeError('exhausted', `Shoe has ${this.remaining} cards, needed ${n}`);
    const out = this.cards.slice(this.pos, this.pos + n);
    this.pos += n;
    return out;
  }

  draw(n: number): Promise<Card[]> {
    try {
      return Promise.resolve(this.drawSync(n));
    } catch (e) {
      return Promise.reject(e);
    }
  }

  shuffleSync(): void {
    this.pos = 0;
    if (this.stack) {
      this.cards = this.stack.map((c) => cardFromCode(c));
      return;
    }
    this.cards = this.base.slice();
    shuffleInPlace(this.cards, this.rng);
  }

  shuffle(): Promise<void> {
    this.shuffleSync();
    return Promise.resolve();
  }

  needsShuffle(penetration: number): boolean {
    return pastCutCard(this.remaining, this.total, penetration);
  }
}
