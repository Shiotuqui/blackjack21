---
name: success-metrics
description: "Define measurable success criteria that prove the POC works. Used by Paige (product-owner)."
---

# Success metrics

Output: `docs/product/metrics.md`

| Metric | Target | Measured by |
| --- | --- | --- |
| Full shoe playable without errors | 100% | Quinn e2e |
| Hint matches strategy table | 100% of cells | Quinn strategy-table-verification |
| Simulation speed | 100k hands < 10 s on a laptop | Quinn performance-testing |
| Simulated house edge (basic strategy) | within Sal's expected range | Quinn simulation-sanity-checks |
| Deployed on Netlify | live URL works | Nova post-deploy-check |
| Lighthouse performance / accessibility | ≥ 90 / ≥ 95 | Nova + Quinn |
| First-time player completes a hand | < 30 s without help | Juno ux-review |

Adjust targets with the user; every metric names who measures it.
