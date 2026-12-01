---
name: results-visualization
description: "Visualize simulation results clearly: bankroll curves, EV comparisons with CIs, outcome mix. Used by Sigma (simulation-analyst) with Iris's styling."
---

# Results visualization

- **Bankroll curve**: line per strategy (downsampled ≤ 500 pts), same axis, zero line.
- **EV comparison**: dot + 95% CI error bars per strategy (not bars alone).
- **Outcome mix**: stacked 100% bar (win/push/loss/BJ).
- Label units ("units per hand"), sample size and seed in the caption.
- Colors from Iris's tokens; one accent per strategy, colorblind-safe, legends always present.
- In-app: a lightweight chart lib chosen with Atlas (e.g. Recharts or hand-made SVG); in docs: PNG/SVG exports.
