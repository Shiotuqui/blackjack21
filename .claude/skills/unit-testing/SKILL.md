---
name: unit-testing
description: "Write Vitest unit tests for the blackjack engine: totals, soft aces, dealer play, payouts, round transitions. Used by Quinn (qa-engineer)."
---

# Unit testing

- Framework: Vitest (`npm test`), files `tests/unit/**/*.test.ts` (Kai's co-located tests also count).
- Cover: `handValue` (incl. A,A,9 · A,A,A,A,6 · A,6 soft→hard), `isBlackjack` (not after split),
  `allowedActions`, `dealerShouldHit` (S17 and H17), `settle` for every outcome incl. doubles/splits/insurance,
  reducer transitions (illegal events rejected).
- Use Sal's `edge-cases.md` as table-driven tests (`it.each`).
- Use a stacked LocalShoe to force card order.
- Target: engine coverage ≥ 90% lines (`vitest --coverage`).
