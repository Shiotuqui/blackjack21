---
name: simulation-sanity-checks
description: "Verify long simulations land within Sal's expected values to catch engine bugs. Used by Quinn (qa-engineer)."
---

# Simulation sanity checks

Run basic strategy, default rules, fixed seeds:
| Check | Hands | Expected (Sal) | Tolerance |
|---|---|---|---|
| House edge | 1,000,000 | ≈ −0.4% to −0.5% EV | ± 0.3% |
| Player BJ rate | 1,000,000 | ≈ 4.75% | ± 0.1% |
| Dealer bust rate | 1,000,000 | ≈ 28% | ± 0.5% |
| Push rate | 1,000,000 | ≈ 8.5% | ± 0.3% |
Also: determinism (same seed → identical results) and conservation (sum of all cards dealt per shoe ≤ 312, no duplicates beyond 6 per code).
Mark as slow tests (`describe.skipIf(!process.env.SLOW)`) — run before releases, not every commit.
