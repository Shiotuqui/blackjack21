---
name: house-rules
description: "Define the blackjack house rule set the whole team builds against. Used by Sal (blackjack-expert)."
---

# House rules

Output: `docs/blackjack/house-rules.md` and `docs/blackjack/house-rules.json`

## Recommended POC defaults
```json
{
  "decks": 6,
  "penetration": 0.75,
  "dealerHitsSoft17": false,
  "blackjackPays": 1.5,
  "doubleOn": "any2",
  "doubleAfterSplit": true,
  "maxSplitHands": 4,
  "resplitAces": false,
  "hitSplitAces": false,
  "surrender": "none",
  "insurance": true,
  "dealerPeeks": true,
  "minBet": 10,
  "maxBet": 500,
  "startingBankroll": 1000
}
```
Notes:
- Dealer peeks for blackjack with A or 10 up (American hole card) → player loses only original bet.
- Split aces receive one card each; A+10 after split = 21, not blackjack.
- Every strategy table and expected value must name the rule set it assumes.
- Any change is a user decision (escalate via Ace).
