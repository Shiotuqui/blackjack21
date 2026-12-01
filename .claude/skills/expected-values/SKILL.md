---
name: expected-values
description: "Supply reference statistics used to validate the engine and simulations. Used by Sal (blackjack-expert); consumed by Quinn and Sigma."
---

# Expected values (validation references)

Output: `docs/blackjack/expected-values.md`. For 6D, S17, DAS, no surrender, 3:2, basic strategy:

| Quantity | Approximate value |
| --- | --- |
| House edge | ≈ 0.4–0.5% of initial bet |
| Player blackjack frequency | ≈ 4.75% of hands |
| Dealer bust rate (all up cards) | ≈ 28% |
| Hand outcomes | win ≈ 42–43%, push ≈ 8.5%, loss ≈ 49% |
| Std. deviation per hand | ≈ 1.15 units |
| Dealer bust by up card | 2≈35% 3≈37% 4≈40% 5≈42% 6≈42% 7≈26% 8≈24% 9≈23% 10≈21% A≈12–17% |

Testing tolerance: with N hands, the edge's standard error ≈ 1.15/√N
(e.g. 1M hands → ±0.12% → use ±0.3% as a 2.5σ band). Cite sources for final numbers.
