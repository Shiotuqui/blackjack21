---
name: shoe-abstraction
description: "Specify the Shoe interface with ApiShoe (Deck of Cards API) and LocalShoe (seeded RNG) implementations. Used by Atlas (architect); implemented by Kai."
---

# Shoe abstraction

```ts
export type Rank = 'A'|'2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'10'|'J'|'Q'|'K';
export type Suit = 'S'|'H'|'D'|'C';
export interface Card { code: string; rank: Rank; suit: Suit; image?: string; }

export interface Shoe {
  readonly decks: number;
  readonly remaining: number;          // cards left
  draw(n: number): Promise<Card[]>;    // throws ShoeError on failure
  shuffle(): Promise<void>;            // full reset
  needsShuffle(penetration: number): boolean;  // remaining < total*(1-penetration)
}
```
- **ApiShoe**: Deck of Cards API; creates shoe with `new/shuffle/?deck_count=N`; maps code `0x` → rank `10`;
  recreates on 404; checks `success`. Interactive play only.
- **LocalShoe**: in-memory, `seed`-able PRNG (e.g. mulberry32), Fisher–Yates; synchronous internally
  (wrap in resolved Promise or offer `drawSync` for the simulator). Also supports a **stacked** order for tests.
Card codes stay API-compatible so images work for both.
