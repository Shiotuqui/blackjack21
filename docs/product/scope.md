# POC scope — first draft

## Problem
Players can't easily practice blackjack techniques and see, with numbers, how those techniques compare.

## Who
Curious beginner-to-intermediate player who wants to learn basic strategy and try Hi-Lo counting with play money.

## House rules (fixed by Ace)
6 decks · dealer stands soft 17 · blackjack pays 3:2 · double any two · DAS · split up to 4 hands ·
no resplit aces · no surrender · insurance offered · one seat · bankroll 1,000 play chips · bet 10–500.

## In scope (first draft)
1. **Playable table**: Deck of Cards API shoe (`ApiShoe`), automatic offline `LocalShoe` fallback if the API fails.
2. **Player actions**: hit, stand, double, split (up to 4 hands), insurance when dealer shows an ace.
3. **Basic-strategy hint panel**: recommended move + one-line "why"; flags when the player deviates.
4. **Hi-Lo count panel** (toggle, off by default): running count, decks remaining, true count.
5. **Bankroll with chips**: 1,000 play chips, bet 10–500, chip-click betting, reset bankroll button.
6. **Simulation screen** (`LocalShoe`, seeded): basic strategy flat bet vs Hi-Lo bet spread vs naive
   "never bust", showing EV per hand, house edge, and bankroll curve.
7. **Practice-only disclaimer**: footer + first-run notice; glass UI, deployable to Netlify.

## Not now (later)
- Surrender, H17/6:5/other rule variants, rule settings UI
- Index plays / count deviations (Illustrious 18), other counting systems
- Multiple player seats, multiplayer, accounts, leaderboards, persistence beyond localStorage
- Count drills / flashcard trainer modes, partial-deck scenario practice
- Sound, haptics, advanced animations beyond basic deal/flip
- Native apps, PWA/offline install, i18n
- Real money, deposits, purchases, cash-out: **never**

## Done when
All "must" stories in [`user-stories.md`](./user-stories.md) pass, and targets in [`metrics.md`](./metrics.md) are met.
