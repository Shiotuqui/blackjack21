---
name: results-statistics
description: "Compute and interpret EV, standard error, confidence intervals and risk of ruin from simulation output. Used by Sigma (simulation-analyst)."
---

# Results statistics

- EV/hand = mean(net units per hand); SE = sd/√N; 95% CI = EV ± 1.96·SE.
- Difference between strategies with CRN: compute per-hand (or per-shoe) paired differences → mean ± 1.96·SE of differences.
- Report per 100 hands too (EV×100, σ×10).
- Risk of ruin (approx., positive EV): RoR ≈ exp(−2·EV·B / σ²) with B = bankroll in units.
- Edge as % of initial bet vs % of total action — state which.
- Interpretation sentence first: "With 95% confidence, Hi-Lo (1–8) earns between +0.4% and +0.9% per initial unit…"
Small scripts (Node/TS or Python) live in `docs/analysis/scripts/`.
