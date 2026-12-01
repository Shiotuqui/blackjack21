# Status — First draft
_Updated: 2026-12-01_

## Done
- [x] Scope, stories, metrics — Paige — `docs/product/`
- [x] House rules, strategy tables, deviations, teaching copy, EVs, edge cases — Sal — `docs/blackjack/`
- [x] Journey/flows, micro-interactions, motion — Juno — `docs/ux/`
- [x] Glass tokens, CSS, screens — Iris — `docs/ui/`
- [x] Architecture, interfaces, ADRs 0001–0004 — Atlas — `docs/architecture/`, `docs/adr/`
- [x] App: Play + Simulate + About — Kai — `src/`
- [x] QA: 115 tests pass, e2e smoke 14/14, 0 strategy mismatches — Quinn — `docs/qa/2026-12-01-report.md`
- [x] netlify.toml + deploy guide — Nova — `docs/deploy/netlify.md`

## Next (minor, from QA)
- [ ] Persist bet on reload mid-round (`src/ui/table/useTable.ts`) — Kai
- [ ] Count BJ-vs-BJ pushes in sim blackjack rate (`src/sim/simulate.ts`) — Kai
- [ ] Re-check win/push/loss reference figures — Sal
- [ ] Add a 10 chip — Iris/Kai
- [ ] Accessibility scan, visual regression, Lighthouse on the live URL — Quinn
- [ ] Verify live Deck of Cards API images after deploy — Nova

## Decisions
- 2026-12-01 — House rules 6D, S17, DAS, 3:2, no surrender — Ace (defaults; user may change)

## Waiting on the user
- Deploy to Netlify manually (see `docs/deploy/netlify.md`)
