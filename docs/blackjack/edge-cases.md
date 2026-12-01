# Edge cases — 6D-S17-DAS-NS (see `house-rules.json`)

Card codes are Deck of Cards API codes; `0` = ten. Deal order P1, D-up, P2, D-hole. Bet = 10 unless noted.
Reproduce with a stacked LocalShoe or `/api/deck/new/shuffle/?cards=...` (deal order = draw order).

| # | Setup (deal order) | Expected result |
| --- | --- | --- |
| 1 | `AS, AH, KD, 0C` — player BJ vs dealer BJ | Dealer peeks → push. Net 0. No player action. |
| 2 | `9S, AH, 9D, KC`, insurance 5 taken | Insurance pays 2:1 (+10); main bet loses (−10). Net 0. |
| 3 | `AS, 6H, AD, 0C`, split; next `KH`, `5D` | Each ace gets one card, no more actions. A+K = 21 paid **1:1**, not 3:2. A+5 = soft 16 stands. |
| 4 | `8S, 6H, 8D, 0C`; next `8H, 8C, 3D, …` | Resplit 8s up to 4 hands; a further 8 on the 4th hand can't split (play as hard 16). DAS: 8+3 = 11 may double. |
| 5 | `AS, 4H, 6D, 0C`, double; next `9C` | Soft 17 doubles (D vs 4); A,6,9 = **hard 16**, bet 20, no more cards. |
| 6 | Player `AS, AH, 9D` / `AS, AH, AD, AC, 6S` | Soft 21 / 20 (A,A,9 = 1+11+9; A,A,A,A,6 = 4+6+10). Neither is blackjack. |
| 7 | Dealer `AH` up, `6C` hole, player 18 | S17: dealer stands on soft 17 → player wins. (H17 would hit.) |
| 8 | Player splits 8s, busts both; dealer `0C`+`6H` | Dealer reveals, does **not** draw. Both hands lose (−20). |
| 9 | Cut card (remaining < 78 of 312) reached mid-round | Finish the round from the same shoe; shuffle before the next round; reset running count to 0. |
| 10 | API `success:false` or fewer cards than `count` | Don't crash or deal a partial hand: reshuffle / new shoe, redraw; surface a retryable error. 404 deck → new shoe. |
| 11 | Bankroll 5, minBet 10 | Game-over state; offer reset to 1000. Bet input clamps to [10, min(500, bankroll)]. |
| 12 | Card code `0H` (value `"10"`) | Counts as 10 and Hi-Lo −1; `0H, AS` is blackjack. Don't parse `0` as zero. |

Extra checks: dealer with `0`/face up peeks but no insurance offered; player 21 (3+ cards) vs dealer BJ
can't happen post-peek; double on 3+ cards not allowed (D→H, Ds→S); split aces drawing an ace stay unsplit (no resplit).
