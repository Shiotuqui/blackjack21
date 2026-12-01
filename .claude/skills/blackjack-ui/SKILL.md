---
name: blackjack-ui
description: "Build the blackjack table UI: hands, cards, actions, hint panel, count panel and bankroll. Used by Kai (game-developer)."
---

# Blackjack UI

Screens/components (per Juno's flows and Iris's screens):
- `Table` (background + dealer area + player area)
- `HandView` (cards, total badge, soft indicator, result badge; multiple hands after split)
- `CardView` (API SVG, alt text "King of Spades", face-down back)
- `ActionDock` (Hit/Stand/Double/Split; disabled per `allowedActions`; keyboard H/S/D/P)
- `BetPanel` (chips, bet, deal button)
- `HintPanel` (move + why from Sal's teaching JSON; hint modes)
- `CountPanel` (running count, true count, decks-left meter; hidden by default)
- `BankrollDisplay` (count-up animation, tabular numbers)
- `Disclaimer` (practice only, no real money)
Announce game events through one `aria-live` region.
