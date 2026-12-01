# Architecture overview — first draft
Owner: Atlas · 2026-12-01 · Types: [`interfaces.md`](./interfaces.md) · Tree: [`folder-structure.md`](./folder-structure.md)

Static SPA (Vite 8 + React + TS strict + Tailwind v4 + motion) → `dist/` → Netlify. No server, no router
(App holds `tab: 'table' | 'simulate'`), no chart lib (hand-made SVG). ADRs 0001–0004.

## Modules and dependency direction
```
                    ┌──────────── ui/ (React) ────────────┐
                    │ TableScreen + useTable (controller) │   SimScreen + useSimulation
                    └───────┬───────────────┬─────────────┘        │ postMessage
                            │               │                      ▼
                            │               │               sim/sim.worker.ts → sim/simulate.ts
                            ▼               ▼                      │        │
                         shoe/ ◄─────── strategy/ ◄────────────────┘        │
                     (Api|Local)           │  (basic, hiLo, neverBust, count)│
                            │              ▼                                 │
                            └────────► engine/ ◄─────────────────────────────┘
                                   (pure, sync, no I/O)
                                           │
                                         data/*.json (leaf)
```
Allowed imports (arrow = "may import"): `ui → sim, strategy, shoe, engine` · `sim → strategy, shoe, engine` ·
`strategy → engine, data` · `shoe → engine/cards` · `engine → data`. Nothing imports `ui`.
`engine/ shoe/ strategy/ sim/` never import `react`, `motion`, or touch `window`/`document`
(`fetch` is allowed only in `shoe/apiShoe.ts`). Enforced by `tests/boundaries.test.ts`, which scans import lines.

## Core idea: cards are injected
The engine never draws. `reduce(state, event, rules)` is a pure, synchronous reducer; events that need
cards carry them (`DEAL {bet, cards[4]}`, `HIT {card}`, `DOUBLE {card}`, `SPLIT {cards[2]}`, `DEALER_HIT {card}`).
Whoever drives the round draws first, then dispatches:

| Driver | Shoe | Decisions | Draw |
| --- | --- | --- | --- |
| `ui/table/useTable.ts` | `ApiShoe` (fallback `LocalShoe`) | human clicks | `await shoe.draw(n)` |
| `sim/simulate.ts` (in a Worker) | `LocalShoe` seeded | `Strategy.decide` | `shoe.drawSync(n)` |

Same rules, same settlement, same tests for both. The engine is exhaustively unit-testable with stacked cards.

## Runtime flow (table)
1. Betting: chips set a local bet → `deal(bet)`: reshuffle if `shoe.needsShuffle(rules.penetration)`
   (reset count), `draw(4)`, dispatch `DEAL`.
2. Engine handles peek/insurance/blackjack itself; phase moves to `insurance` or `playerTurn` or `roundOver`.
3. Buttons are enabled from `allowedActions(state, rules)`; while a draw is in flight `busy` disables them.
4. While `phase === 'dealerTurn'` the controller draws one card and dispatches `DEALER_HIT` (one per animation step).
   The reducer settles automatically when the dealer must stand → `roundOver`.
5. Each transition writes `state.events: UiEvent[]`; the count panel and animations consume those —
   animations never decide game logic.

## Failure handling (ApiShoe)
Retry ×2 with backoff; HTTP 404 → create a new shoe and continue; still failing → controller swaps to
`LocalShoe` (cards already in play stay in state), shows the offline notice, resets the count.

## Persistence
`localStorage` only: bankroll, count-panel toggle, first-run flag, reduced-motion toggle (`lib/storage.ts`).
`deck_id` lives in memory + `sessionStorage`.

## Budgets
Initial JS ≤ 200 KB gz. Simulation of 100k rounds × 3 strategies runs in the worker without freezing the UI.
