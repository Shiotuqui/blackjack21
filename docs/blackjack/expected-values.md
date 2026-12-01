# Expected values — validation references

**Rules assumed:** 6 decks, S17, BJ 3:2, double any two, DAS, split to 4 hands, no resplit/hit split aces,
no surrender, dealer peeks. Strategy: `strategy/basic-strategy.json`, flat bets, no insurance.
Sources: Wizard of Odds house-edge calculator and dealer-outcome tables; Griffin, *Theory of Blackjack*.

| Quantity | Reference | Test tolerance (1M hands) |
| --- | --- | --- |
| House edge (per initial bet) | ≈ 0.42% (0.40–0.46%) | ±0.30% (abs) |
| Player blackjack frequency | 4.75% | ±0.10% |
| Dealer blackjack frequency | 4.75% | ±0.10% |
| Player win / push / loss (hands) | ≈ 42.4% / 8.5% / 49.1% | ±0.5% each |
| Dealer bust rate, all up cards | ≈ 28.5% | ±0.5% |
| Std. deviation per hand | ≈ 1.15 units | ±0.03 |
| Dealer bust by up card (S17) | 2: 35% · 3: 37% · 4: 40% · 5: 42% · 6: 42% · 7: 26% · 8: 24% · 9: 23% · 10: 21% · A: 12% (after peek ≈ 17%) | ±1.0% each |
| Full shoe Hi-Lo running count | exactly 0 | exact |
| Initial deal: P(dealer A up) | 1/13 ≈ 7.69% | ±0.1% |

Standard error of the edge ≈ 1.15/√N (1M hands → ±0.115%; ±0.30% ≈ 2.5σ). For 100k hands widen
to ±0.9%. Any H17 or surrender change shifts the edge (H17 ≈ +0.2%); re-baseline before testing.
