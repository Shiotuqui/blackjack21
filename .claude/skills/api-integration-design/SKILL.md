---
name: api-integration-design
description: "Design how the app talks to the Deck of Cards API: batching, caching, errors and fallbacks. Used by Atlas (architect)."
---

# API integration design

Reference: `docs/deck-of-cards-api.md`.

- One shoe per session: `GET /api/deck/new/shuffle/?deck_count=6`; keep `deck_id` in memory (+ sessionStorage).
- Batch the opening deal (`count=4`); single draws for hits.
- Use `remaining` from responses for penetration and true count — no extra info calls.
- Reshuffle with `GET /api/deck/<id>/shuffle/` (full reset) when `needsShuffle`.
- **Never use piles** (broken for multi-deck shoes); hands live in app state.
- Errors: HTTP 404 → create a new shoe and continue; `success:false` → treat as error; network failure →
  retry ×2 with backoff, then offer "Play offline" (LocalShoe) with a notice.
- Images: use `images.svg` (AD quirk), let the browser cache; optional preload of the next card back.
- CORS is open (`*`), so call directly from the browser; no Netlify Function needed.
