---
name: visual-regression
description: "Catch UI and glass regressions with Playwright screenshots across themes and viewports. Used by Quinn (qa-engineer) with Iris."
---

# Visual regression

- `e2e/visual.spec.ts` with `expect(page).toHaveScreenshot()`.
- Matrix: phone (390×844), desktop (1440×900) × default / reduced-motion / reduced-transparency.
- Screens: table idle, mid-round with hint, blackjack result, split hands, simulation results.
- Freeze randomness: stacked LocalShoe via `?seed=` / test flag; disable animated background in tests.
- Threshold `maxDiffPixelRatio: 0.01`. Iris approves baseline updates.
