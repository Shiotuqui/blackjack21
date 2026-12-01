---
name: deck-of-cards-api-client
description: "Implement the typed Deck of Cards API client and ApiShoe. Used by Kai (game-developer)."
---

# Deck of Cards API client

```ts
const BASE = 'https://deckofcardsapi.com/api/deck';
async function call<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}/${path}`);
  if (res.status === 404) throw new DeckGoneError();
  const data = await res.json();
  if (!data.success) throw new ShoeError(data.error ?? 'API error');
  return data as T;
}
```
- `newShoe(decks)` → `new/shuffle/?deck_count=${decks}`
- `draw(id, n)` → `${id}/draw/?count=${n}`; map each card with `fromApiCode`, keep `images.svg`
- `reshuffle(id)` → `${id}/shuffle/`
- `ApiShoe` implements `Shoe`; on `DeckGoneError` creates a new shoe once and retries.
- Retry network errors ×2 (300ms, 900ms). Test with a mocked `fetch` (Quinn's api-failure-testing).
- Never use the piles endpoints.
