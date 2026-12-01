---
name: experiment-design
description: "Design fair simulation experiments comparing blackjack strategies and betting approaches. Used by Sigma (simulation-analyst)."
---

# Experiment design

Template (`docs/analysis/<date>-<topic>.md`):
- **Question**: e.g. "Does Hi-Lo with a 1–8 spread beat flat-betting basic strategy?"
- **Strategies**: ids from `src/strategy/`.
- **Rules**: Sal's house-rules.json (state deviations).
- **Method**: common random numbers (same seeds/shoes per strategy), N hands, penetration, bet units.
- **Sample size**: choose N so the 95% CI half-width ≈ 1.96 × σ/√N is smaller than the effect you
  care about (σ ≈ 1.15 units/hand flat; larger with spreads). E.g. ±0.1% edge needs ~5M hands.
- **Metrics**: EV/hand, EV per 100 hands, σ, win/push/loss, risk of ruin for a bankroll.
- **Prediction** before running (to avoid fishing).
