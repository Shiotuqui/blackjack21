# Success metrics — first draft

| Metric | Target | Measured by |
| --- | --- | --- |
| Full 6-deck shoe playable without errors (API and LocalShoe) | 100% | Quinn e2e |
| Hint matches basic-strategy table | 100% of cells | Quinn strategy-table check |
| Payouts correct (3:2 BJ, 2:1 insurance, double, split) | 100% of unit tests | Quinn |
| Simulated house edge, basic strategy flat bet | ~0.4–0.6% (Sal to confirm) | Quinn sanity check |
| Ranking: Hi-Lo spread > basic flat > "never bust" | holds at 100k+ hands | Sigma |
| Simulation speed | 100k hands < 10 s on a laptop | Quinn perf test |
| API-down fallback | game continues, badge shown | Quinn (mocked API failure) |
| First-time player completes a hand | < 30 s without help | Juno UX review |
| Disclaimer visible | footer + first run | Quinn |
| Builds and runs on Netlify | `npm run build` passes; live URL works after user deploy | Nova |

Later (not first draft): Lighthouse perf ≥ 90 / a11y ≥ 95.
