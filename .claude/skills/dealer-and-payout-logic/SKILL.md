---
name: dealer-and-payout-logic
description: "Specify exact dealer play, hand totals and settlement rules for the engine. Used by Sal (blackjack-expert) and as a reference by Kai and Quinn."
---

# Dealer & payout logic

## Hand totals
- Cards 2–9 face value; 10/J/Q/K = 10; Ace = 11 or 1.
- Total = sum with aces as 1; if any ace and total + 10 ≤ 21 → add 10 and the hand is **soft**.
- Blackjack = exactly 2 cards totaling 21 on an unsplit hand.

## Round order
1. Bets → deal P, D(up), P, D(hole).
2. Dealer up A → offer insurance (costs ½ bet, pays 2:1).
3. Dealer up A or 10 → peek. Dealer BJ → settle now (player BJ pushes).
4. Player BJ (dealer none) → paid 3:2 immediately.
5. Player acts per hand: hit / stand / double (one card, bet ×2) / split (pairs; per rules).
6. If any player hand not busted and not BJ-settled → dealer reveals and draws:
   hit ≤ 16, stand on hard 17+, **stand soft 17** (S17) unless rules say H17.
7. Settle: bust loses; dealer bust → live hands win 1:1; higher total wins 1:1; equal = push.

## Payouts
Win 1:1 · Blackjack 3:2 · Insurance 2:1 · Push returns bet · Double/split settle on the increased stake.
