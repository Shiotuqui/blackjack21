import type { Card } from '../engine/cards';

export interface Shoe {
  readonly kind: 'api' | 'local';
  readonly decks: number;
  readonly total: number; // 52 × decks
  readonly remaining: number;
  init(): Promise<void>;
  draw(n: number): Promise<Card[]>;
  shuffle(): Promise<void>;
  needsShuffle(penetration: number): boolean;
}

export interface SyncShoe extends Shoe {
  drawSync(n: number): Card[];
  shuffleSync(): void;
}

export type ShoeErrorKind = 'network' | 'api' | 'notFound' | 'exhausted';

export class ShoeError extends Error {
  readonly kind: ShoeErrorKind;
  constructor(kind: ShoeErrorKind, msg: string) {
    super(msg);
    this.kind = kind;
    this.name = 'ShoeError';
  }
}

/** remaining < total × (1 − penetration) */
export function pastCutCard(remaining: number, total: number, penetration: number): boolean {
  return remaining < total * (1 - penetration);
}
