---
name: strategy-table-verification
description: "Assert every cell of the basic strategy implementation against Sal's reference table. Used by Quinn (qa-engineer)."
---

# Strategy table verification

1. Load reference `docs/blackjack/strategy/basic-strategy.json` (Sal's — never from `src/`).
2. For every hard total 5–21, soft A2–A9, pair 2–A × dealer 2–A, build a representative hand and
   call `basicStrategy.decide(ctx)`.
3. Map `D`→double if allowed else hit; `Ds`→double if allowed else stand. Test both "2 cards" and
   "3+ cards" contexts.
4. Report mismatches as a grid (expected/actual) in the test output and in `docs/qa/<date>-report.md`.
Pass = 0 mismatches.
