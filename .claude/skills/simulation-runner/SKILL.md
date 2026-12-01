---
name: simulation-runner
description: "Run many hands with LocalShoe and strategy plug-ins in a Web Worker and show results. Used by Kai (game-developer); analyzed by Sigma."
---

# Simulation runner

- `src/sim/worker.ts` (Vite: `new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })`).
- Input: `{ hands, seed, rules, strategies: string[], betting }`.
- For each strategy, replay the **same seeds** (common random numbers) through the engine with LocalShoe.
- Post progress every ~1% (`{ done, total }`) and final results:
  `{ strategy, hands, netUnits, evPerHand, stdDev, winRate, pushRate, lossRate, bjRate, bankrollCurve (downsampled ≤ 500 points) }`.
- Must run 100k hands < 10s on a laptop; no per-card animation in sim mode.
- Cancel button terminates the worker.
