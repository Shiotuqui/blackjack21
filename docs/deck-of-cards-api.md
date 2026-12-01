# Deck of Cards API — Research Notes

> Researched 2026-12-01. Sources: the official docs at <https://deckofcardsapi.com/> and the
> open-source server code at <https://github.com/crobertsbmw/deckofcards> (MIT license,
> `deck/views.py`, `deck/models.py`, `deck/urls.py`, last commit July 2025).
> Found via the [Vibe Coding API Directory](https://mcp-api.netlify.app/) entry "Deck of Cards API"
> (Fun & Games · Free, no key · Beginner · build ideas: blackjack game, war card game, tarot-style picker).

## At a glance

| Item | Value |
| --- | --- |
| Base URL | `https://deckofcardsapi.com/api/` |
| Auth | None — no key, no sign-up |
| Methods | `GET` or `POST` (every parameter is accepted as a query string or form field) |
| Format | JSON (`application/json`) |
| CORS | `Access-Control-Allow-Origin: *` on every response → callable straight from browser JS |
| Rate limit | Not published. Directory listing asks users to "be polite: cache results and stay under the rate limit" |
| Deck lifetime | A deck is deleted after **2 weeks** with no activity |
| Max decks per shoe | **20** (`deck_count` 1–20) |
| Randomness | Python `random.shuffle` server-side (fine for a game, not cryptographic) |
| Self-hosting | Yes — Django app with a Dockerfile (`docker run -p 8000:8000 deckofcards`) |

Every response contains `"success": true|false`. Failures add an `"error"` string.

## Card codes

Each card is a two-character, case-insensitive code: **value + suit**.

| Value char | Meaning | `value` field in JSON |
| --- | --- | --- |
| `A` | Ace | `"ACE"` |
| `2`–`9` | Pip cards | `"2"` … `"9"` |
| `0` | **Ten** (note: zero, not `10`) | `"10"` |
| `J` `Q` `K` | Face cards | `"JACK"`, `"QUEEN"`, `"KING"` |
| `X` | Joker (only with `jokers_enabled=true`; codes `X1`, `X2`) | `"JOKER"` |

| Suit char | `suit` field |
| --- | --- |
| `S` | `"SPADES"` |
| `D` | `"DIAMONDS"` |
| `C` | `"CLUBS"` |
| `H` | `"HEARTS"` |

Card object returned by draw / list endpoints:

```json
{
  "code": "KH",
  "image": "https://deckofcardsapi.com/static/img/KH.png",
  "images": {
    "svg": "https://deckofcardsapi.com/static/img/KH.svg",
    "png": "https://deckofcardsapi.com/static/img/KH.png"
  },
  "value": "KING",
  "suit": "HEARTS"
}
```

Quirk: the Ace of Diamonds image is `aceDiamonds.png/.svg`, not `AD.png` — always use the
`image`/`images` URL from the response instead of building it yourself.
Card back: `https://deckofcardsapi.com/static/img/back.png`.

## Endpoints

`<deck_id>` is the 12-character id returned when a deck is created. Anywhere a `<deck_id>`
is expected for drawing, `new` can be used instead to create + shuffle + draw in one call.

### Create a deck

| Call | Effect |
| --- | --- |
| `GET /api/deck/new/` | New **unshuffled** deck (order: spades A→K, diamonds, clubs, hearts) |
| `GET /api/deck/new/shuffle/?deck_count=6` | New **shuffled** shoe of N decks (default 1, max 20) |
| `GET /api/deck/new/shuffle/?cards=AS,2S,KS,...` | Partial deck containing only the listed codes |
| `…&jokers_enabled=true` | Adds two jokers (irrelevant for blackjack) |

```json
{ "success": true, "deck_id": "3p40paa87x90", "shuffled": true, "remaining": 312 }
```

### Deck info

`GET /api/deck/<deck_id>/` → `{success, deck_id, remaining, shuffled}`. Not shown on the docs
page but present in `urls.py`. Useful to check shoe penetration without drawing.

### Draw cards

`GET /api/deck/<deck_id>/draw/?count=2` (default `count=1`)
`GET /api/deck/new/draw/?count=2&deck_count=6` (new shuffled shoe + draw in one request)

```json
{
  "success": true,
  "deck_id": "kxozasf3edqu",
  "cards": [ { "code": "6H", "value": "6", "suit": "HEARTS", "image": "…", "images": {…} } ],
  "remaining": 50
}
```

If `count` > remaining, the server **still returns whatever cards were left**, sets
`"success": false`, and adds `"error": "Not enough cards remaining to draw N additional"`.
Cards come off the top of the stack (index 0).

### Reshuffle

| Call | Effect |
| --- | --- |
| `GET /api/deck/<deck_id>/shuffle/` | **Full reset**: every card (drawn and in piles) goes back, all piles are deleted, whole shoe reshuffled. Keeps the original `deck_count` / partial-deck contents |
| `GET /api/deck/<deck_id>/shuffle/?remaining=true` | Shuffles only the cards still in the stack; drawn cards and piles are untouched |

For blackjack, the plain `shuffle/` is the "shuffle the shoe after the cut card" call.

### Return cards to the deck

| Call | Effect |
| --- | --- |
| `GET /api/deck/<deck_id>/return/` | Returns every drawn card that is not in a pile to the **bottom** of the stack (not shuffled) |
| `GET /api/deck/<deck_id>/return/?cards=AS,2S` | Returns only those cards |
| `GET /api/deck/<deck_id>/pile/<pile>/return/` | Returns a whole pile to the stack |
| `GET /api/deck/<deck_id>/pile/<pile>/return/?cards=AS` | Returns specific cards from a pile |

### Piles (named card groups — hands, discard tray, etc.)

| Call | Effect |
| --- | --- |
| `GET /api/deck/<deck_id>/pile/<pile>/add/?cards=AS,2S` | Add drawn cards to a pile (created on the fly). A card moved here is removed from any other pile |
| `GET /api/deck/<deck_id>/pile/<pile>/list/` | List cards in one pile (other piles show only counts) |
| `GET /api/deck/<deck_id>/pile/list/` | List cards in **all** piles (added July 2025, not on docs page) |
| `GET /api/deck/<deck_id>/pile/<pile>/shuffle/` | Shuffle a pile |
| `GET /api/deck/<deck_id>/pile/<pile>/draw/?count=2` | Draw from the **top** of a pile |
| `GET /api/deck/<deck_id>/pile/<pile>/draw/?cards=AS` | Draw specific cards |
| `GET /api/deck/<deck_id>/pile/<pile>/draw/bottom/?count=1` | Draw from the bottom |
| `GET /api/deck/<deck_id>/pile/<pile>/draw/random/?count=1` | Draw random cards |

Pile response:

```json
{ "success": true, "deck_id": "3p40paa87x90", "remaining": 12,
  "piles": { "discard": { "remaining": 2 } } }
```

## Errors & edge cases (from the source code)

| Situation | Response |
| --- | --- |
| Unknown / expired `deck_id` | HTTP **404**, `{"success": false, "error": "Deck ID does not exist."}` |
| `deck_count` > 20 or < 1 | HTTP 200, `success: false`, `"The max number of Decks is 20."` / `"The min number of Decks is 1."` |
| Draw more than remaining | HTTP 200, `success: false`, partial `cards` returned (see above) |
| `pile/add/` without `cards` | HTTP 404, `"You must specify cards to add to the pile."` |
| Return/draw from a pile that doesn't exist | HTTP 404 on `return`; `draw`/`shuffle` on a missing pile is unhandled server-side (expect HTTP 500) |
| Invalid card codes in `cards=` | Silently ignored (filtered out) |
| Non-numeric `count` / `deck_count` | Unhandled `int()` error (expect HTTP 500) |

Always check `success` — several failures come back as HTTP 200.

## ⚠️ Piles do not work with multi-deck shoes

The docs say "This will not work with multiple decks" for every pile endpoint. The code shows
why: `pile/add` only accepts a card if that code is **no longer in the stack**. In a 6-deck
shoe there are six `KH` cards, so after drawing one `KH` the other five are still in the
stack and the add is silently dropped. Pile state for multi-deck shoes is therefore
unreliable — **track hands and the discard tray client-side** for blackjack.

## Quick try in the browser

1. <https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=6> → copy `deck_id`
2. `https://deckofcardsapi.com/api/deck/<deck_id>/draw/?count=4`
3. `https://deckofcardsapi.com/api/deck/<deck_id>/` → check `remaining`
4. `https://deckofcardsapi.com/api/deck/<deck_id>/shuffle/` → back to 312

## Minimal client sketch (JavaScript)

```js
const BASE = "https://deckofcardsapi.com/api/deck";

async function call(path) {
  const res = await fetch(`${BASE}/${path}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error ?? `API error on ${path}`);
  return data;
}

const newShoe  = (decks = 6) => call(`new/shuffle/?deck_count=${decks}`);
const draw     = (id, n = 1) => call(`${id}/draw/?count=${n}`);
const shuffle  = (id)        => call(`${id}/shuffle/`);
const info     = (id)        => call(`${id}/`);
```
