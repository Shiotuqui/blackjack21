---
name: api-failure-testing
description: "Test the Deck of Cards API client against 404s, success:false, short draws, slowness and offline. Used by Quinn (qa-engineer)."
---

# API failure testing

Mock `fetch` (Vitest `vi.stubGlobal`) or use Playwright `page.route('**/deckofcardsapi.com/**', ...)`:
1. 404 "Deck ID does not exist." → client creates a new shoe once, game continues.
2. HTTP 200 + `success:false` → error surfaced, no crash.
3. Draw with fewer cards remaining → `success:false` with partial cards → reshuffle path.
4. Timeout / network error → 2 retries, then "Play offline" fallback to LocalShoe.
5. Card code `0S` parsed as ten; `AD` image uses `aceDiamonds.svg` URL from the response.
6. Piles endpoints are never called (assert no request to `/pile/`).
