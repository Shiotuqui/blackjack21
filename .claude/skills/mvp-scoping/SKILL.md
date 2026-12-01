---
name: mvp-scoping
description: "Define the smallest useful blackjack POC and an explicit not-now list. Used by Paige (product-owner)."
---

# MVP scoping

Output: `docs/product/scope.md`

## Template
```markdown
# POC scope
## Problem      — one sentence (e.g. "Players can't easily practice and compare blackjack techniques.")
## Who          — primary persona (from Juno)
## In scope     — ≤ 7 bullets
## Not now      — explicit list
## Done when    — link to metrics.md
```

## Suggested starting MVP (adjust with the user)
In: single-player table (1 hand), 6-deck shoe via Deck of Cards API, hit/stand/double/split,
basic-strategy hint, Hi-Lo running/true count toggle, simple bankroll (play money),
simulation screen (basic strategy vs. "never bust" vs. Hi-Lo bet spread), glass UI, Netlify deploy.
Not now: accounts, multiplayer, real money, leaderboards, insurance/surrender (decide with Sal),
multiple hands per round, native apps.

Rule: anything not needed to prove "practice + compare techniques" goes to Not now.
