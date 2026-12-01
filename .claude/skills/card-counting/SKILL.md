---
name: card-counting
description: "Explain and specify Hi-Lo counting, true count, bet spreads and key deviations for the trainer and simulator. Used by Sal (blackjack-expert)."
---

# Card counting (Hi-Lo)

Output: `docs/blackjack/counting.md` + `docs/blackjack/strategy/deviations.json`

## Tags
2–6 → **+1** · 7–9 → **0** · 10, J, Q, K, A → **−1** (balanced: a full shoe sums to 0)

## True count
TC = running count ÷ decks remaining, where decks remaining = cards remaining ÷ 52
(the API's `remaining` field). Round toward zero (floor for positives) — state the convention.

## Example bet spread (6 decks, play money)
TC ≤ 1 → 1 unit · TC 2 → 2 · TC 3 → 4 · TC 4 → 6 · TC ≥ 5 → 8 units.

## Key deviations (start with these; full Illustrious 18 later)
| Hand | Basic | Deviation |
| --- | --- | --- |
| Insurance | never | take at TC ≥ +3 |
| 16 vs 10 | hit | stand at TC ≥ 0 |
| 15 vs 10 | hit | stand at TC ≥ +4 |
| 10,10 vs 5 | stand | split at TC ≥ +5 |
| 10,10 vs 6 | stand | split at TC ≥ +4 |
| 10 vs 10 | hit | double at TC ≥ +4 |
| 12 vs 3 | hit | stand at TC ≥ +2 |
| 12 vs 2 | hit | stand at TC ≥ +3 |
| 11 vs A | hit (S17) | double at TC ≥ +1 |

Index numbers vary slightly by source and rules; cite the source used.
