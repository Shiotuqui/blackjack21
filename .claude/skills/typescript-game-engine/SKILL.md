---
name: typescript-game-engine
description: "Implement the pure TypeScript blackjack engine (cards, hands, rules, round reducer) with unit tests. Used by Kai (game-developer)."
---

# TypeScript game engine

Follow `docs/architecture/` and Sal's `dealer-and-payout-logic` / `house-rules.json`.

## Order of work
1. `cards.ts` — Card type, rank values, `fromApiCode('0H') → {rank:'10', suit:'H'}`.
2. `hand.ts` — `handValue(cards) → { total, soft }`, `isBlackjack`, `isBust`, `canSplit`.
3. `rules.ts` — `HouseRules` type + defaults loaded from Sal's JSON.
4. `actions.ts` — `allowedActions(hand, state, rules)`.
5. `dealer.ts` — `dealerShouldHit(hand, rules)` (S17/H17).
6. `settle.ts` — payouts incl. 3:2, doubles, splits, insurance, pushes.
7. `round.ts` — reducer `next(state, event)` per `state-management`.
Write Vitest tests next to each step (`*.test.ts`), including Sal's edge cases. Keep functions pure.
