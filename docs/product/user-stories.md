# User stories — first draft

### US-01 Play a hand
As a player, I want to bet and play a hand against the dealer, so that I can practice blackjack.
- Given bankroll 1,000 and a bet of 10–500, When I press Deal, Then I get 2 cards, dealer shows 1 up card + 1 hole card, and the bet is deducted.
- Given the dealer's hand, When the player's hands are done, Then the dealer draws to 17 and stands on all 17s (including soft 17).
- Given a natural blackjack vs a non-blackjack dealer, When the round settles, Then I'm paid 3:2.
- Given a bet outside 10–500 or above my bankroll, When I try to deal, Then Deal is disabled with a reason.
**Priority:** must · **Size:** L · **Owners:** Kai, Sal (rules), Quinn

### US-02 Offline fallback
As a player, I want the game to keep working if the card API is down, so that practice is never blocked.
- Given the Deck of Cards API errors or times out (>5 s) or returns 404, When a shoe is needed, Then the game switches to `LocalShoe` and shows a small "offline deck" badge.
- Given 75% penetration is reached, When the round ends, Then the shoe reshuffles and the count resets.
**Priority:** must · **Size:** M · **Owners:** Atlas, Kai

### US-03 Double, split, insurance
As a player, I want all standard actions, so that I can follow basic strategy fully.
- Given my first two cards, When I choose Double, Then my bet doubles, I get exactly 1 card, and my hand ends.
- Given a pair, When I split, Then I play each hand separately, up to 4 hands; split aces get 1 card each and cannot resplit; doubling after split is allowed.
- Given the dealer's up card is an ace, When the hand starts, Then I'm offered insurance (up to half my bet), paying 2:1 if the dealer has blackjack.
**Priority:** must · **Size:** L · **Owners:** Kai, Sal

### US-04 Basic-strategy hint
As a beginner, I want to see the recommended move and why, so that I learn basic strategy.
- Given hints are on, When my turn starts, Then the panel shows the move from Sal's 6-deck S17 DAS table for my hand vs the dealer up card.
- Given I choose a different move, When I act, Then I see "Basic strategy says: <move>" with a one-line why.
**Priority:** must · **Size:** M · **Owners:** Sal (table), Juno (feedback), Quinn (table check)

### US-05 Hi-Lo count panel
As a learner, I want to see the running and true count, so that I can check my own counting.
- Given the count panel is toggled on, When any card is revealed, Then the running count updates (2–6 +1, 7–9 0, 10–A −1).
- Given the panel is on, When the count updates, Then the true count = running ÷ decks remaining (1 decimal) is shown.
- Given the panel is off, When I play, Then no count is visible (the hole card isn't counted until revealed).
**Priority:** must · **Size:** S · **Owners:** Sal, Kai

### US-06 Compare techniques by simulation
As a learner, I want to simulate strategies side by side, so that I can see which technique performs best.
- Given the simulation screen, When I run N hands (default 100k) with a seed, Then I see for each of basic flat bet, Hi-Lo spread (1–8 units), and "never bust": EV per hand, house edge %, and final bankroll.
- Given the same seed, When I rerun, Then results are identical.
- Given the results, When shown, Then the house edge is presented honestly (basic strategy loses slightly over time).
**Priority:** must · **Size:** L · **Owners:** Sigma, Sal (expected ranges), Kai

### US-07 Practice-only disclaimer
As a user, I want to know this is play money only, so that I'm not misled.
- Given any screen, When I scroll to the footer, Then I see "Practice tool for learning blackjack strategy. No real money. Card counting knowledge doesn't guarantee winnings."
- Given my first visit, When the app loads, Then a dismissible notice shows the same text.
**Priority:** must · **Size:** S · **Owners:** Juno, Kai

### US-08 Out of chips
As a player, I want to reset my bankroll, so that I can keep practicing after losing.
- Given my bankroll is below 10, When the round ends, Then I'm offered "Reset to 1,000 chips".
**Priority:** should · **Size:** S · **Owners:** Kai
