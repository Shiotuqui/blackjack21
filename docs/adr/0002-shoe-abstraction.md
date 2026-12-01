# 0002. Shoe abstraction with cards injected into a pure engine
Date: 2026-12-01 · Status: accepted
## Context
Interactive play should use the Deck of Cards API (real shoe, images); simulations need 100k+ rounds,
which the API cannot serve. The API may also be down.
## Decision
`Shoe` interface with `ApiShoe` (async, network) and `LocalShoe` (seeded mulberry32 + Fisher–Yates, `drawSync`,
stacked order for tests). The engine never draws: callers draw and pass cards in events (`DEAL`, `HIT`, …),
so one synchronous reducer serves the UI controller and the simulator. Same card codes in both shoes.
API failure (after 2 retries / 404 recreate) → switch to `LocalShoe` with a notice.
## Consequences
Engine is fully deterministic and testable; simulator is fast. Split draws both cards at once (order differs
slightly from a live table; statistically irrelevant). Controller owns async/busy handling.
