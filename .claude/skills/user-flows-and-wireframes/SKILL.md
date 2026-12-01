---
name: user-flows-and-wireframes
description: "Produce user flows and low-fidelity wireframes for every screen and state. Used by Juno (ux-designer)."
---

# User flows & wireframes

Output: `docs/ux/flows.md`

1. **Flow diagrams** in Mermaid (`flowchart TD`) for: first run, a round (bet → deal → actions →
   dealer → result), split hands, reshuffle, simulation setup → run → results.
2. **Screens** (phone-first, then desktop): Table, Bet, Hint panel, Count panel (toggle),
   Round result, Simulation setup, Simulation results, Settings (rules view, hints, motion), About/disclaimer.
3. **Wireframes** as ASCII boxes with regions labeled, e.g.
```
┌──────────────────────────┐
│ Dealer  [🂠][K♠]   17    │
│                          │
│ You     [8♥][3♣]   11    │
│ 💡 Double — 11 is strong │
│ [Hit][Stand][Double][Spl]│
│ Bankroll 1,000 · Bet 10  │
└──────────────────────────┘
```
4. **States** for each screen: empty, loading (API), error (API down), success, disabled actions.
