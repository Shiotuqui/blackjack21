# 0003. Hands kept client-side (no API piles)
Date: 2026-12-01 · Status: accepted
## Context
API piles silently drop cards in multi-deck shoes (a code can be added only once it is no longer in the stack).
## Decision
Hands, dealer cards and the discard count live in `RoundState`; the API is used only for create/shuffle/draw.
Penetration and true count use `remaining` from draw responses.
## Consequences
Fewer requests, no pile bugs; a page reload loses the in-progress round (acceptable for a POC).
