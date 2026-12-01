---
name: module-design
description: "Set module boundaries so the engine is pure and testable and strategies are swappable plug-ins. Used by Atlas (architect)."
---

# Module design

```ts
// strategy plug-in
export interface Strategy {
  id: string; name: string;
  decide(ctx: DecisionContext): Action;           // hit | stand | double | split | surrender
  bet?(ctx: BetContext): number;                  // units; default flat
  insurance?(ctx: DecisionContext): boolean;
}
export interface DecisionContext {
  hand: HandView; dealerUp: Card; allowed: Action[];
  runningCount?: number; trueCount?: number; rules: HouseRules;
}
```
- Engine exposes pure functions: `handValue`, `isBlackjack`, `allowedActions`, `dealerShouldHit`, `settle`.
- Rules come from `HouseRules` (Sal's JSON) — no magic numbers.
- UI and simulator both drive the same engine; only the shoe and the decision source differ.
- Dependency direction: ui → sim → strategy → engine ← shoe. No cycles.
