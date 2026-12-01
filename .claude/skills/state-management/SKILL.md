---
name: state-management
description: "Model a blackjack round as an explicit state machine that UI and micro-interactions can hook into. Used by Atlas (architect)."
---

# State management

## Round phases
`idle → betting → dealing → insurance? → peek → playerTurn(handIndex) → dealerTurn → settling → roundOver`
(+ `shuffling` between rounds when `needsShuffle`).

## Implementation
- Engine: pure reducer `next(state, event) → state` with events like `PLACE_BET`, `DEAL`, `HIT`,
  `STAND`, `DOUBLE`, `SPLIT`, `TAKE_INSURANCE`, `DEALER_STEP`, `SETTLE`.
- React: `useReducer` + a thin async controller that draws cards from the Shoe and dispatches.
  Only reach for XState if the reducer becomes hard to follow (ADR first).
- Each transition emits a typed **UI event** (`cardDealt`, `handBusted`, `blackjack`, `countChanged`…)
  that micro-interactions subscribe to — animations never decide game logic.
