# Using the Deck of Cards API for a Blackjack Strategy Game

How the API maps onto blackjack, what it can't do, and a recommended architecture for a game
whose goal is **experimenting with blackjack techniques** (basic strategy, card counting,
bet sizing, deviations). See [`deck-of-cards-api.md`](./deck-of-cards-api.md) for the raw API
reference.

## Mapping blackjack concepts to the API

| Blackjack concept | API feature | Notes |
| --- | --- | --- |
| Shoe (6 or 8 decks) | `new/shuffle/?deck_count=6` | Max 20 decks |
| Dealing a card | `draw/?count=1` | Deal the initial 4 cards with one `count=4` call to save requests |
| Cut card / penetration | `remaining` field | Not built in. Reshuffle when `remaining < shoeSize × (1 − penetration)`, e.g. 75% of 312 → reshuffle below 78 |
| Shuffle after the cut card | `<deck_id>/shuffle/` | Full reset of the shoe |
| Player / dealer hands | Piles (`pile/player/add`) | **Broken for multi-deck shoes** — keep hands in local state |
| Discard tray | Piles | Same problem; just count discarded cards locally |
| Card images | `image` / `images.svg` | Free PNG/SVG art, plus `back.png` for the dealer's hole card |

## Card values for blackjack

The API's `value` is a string; the game must convert it:

```js
function blackjackValue(card) {
  switch (card.value) {
    case "ACE": return 11;                       // downgrade to 1 when the hand busts
    case "KING": case "QUEEN": case "JACK": return 10;
    default: return Number(card.value);          // "2".."10" (code "0X" has value "10")
  }
}
```

Hi-Lo running count per card: `2–6 → +1`, `7–9 → 0`, `10/J/Q/K/A → −1`.
True count = running count ÷ (`remaining` ÷ 52). `remaining` from every draw response gives
the decks-remaining figure directly.

## Limitations that matter for strategy experiments

1. **Speed / volume.** Every card is a network round trip. Evaluating a technique needs
   tens of thousands to millions of hands; at even ~100 ms per request that's hours, and it
   would hammer a free, unrate-limited-but-"be-polite" service. Not viable for simulations.
2. **No published rate limit or SLA.** It is a hobby project; it can be slow or down.
3. **Multi-deck piles don't work** (see above).
4. **No server-side dealing order control** besides partial decks — but partial decks
   (`?cards=`) are handy for testing specific situations (e.g. a deck of only 8s and aces to
   practice splits).
5. **Decks expire after 2 weeks idle** — don't persist a `deck_id` long-term; handle 404 by
   creating a new shoe.
6. **Non-cryptographic shuffle** — irrelevant for practice, but worth knowing.

## Recommended architecture

Use a **pluggable shoe** with two implementations that share the API's card format
(`code`, `value`, `suit`), so the game logic never knows which one it's talking to:

```
            ┌──────────────────────┐
            │  Game engine         │  rules, hand values, dealer play,
            │  + strategy modules  │  basic strategy, Hi-Lo, bet sizing
            └─────────┬────────────┘
                      │  Shoe interface: draw(n), remaining, shuffle()
          ┌───────────┴────────────┐
┌─────────▼─────────┐    ┌─────────▼──────────┐
│ ApiShoe           │    │ LocalShoe          │
│ deckofcardsapi.com│    │ in-memory, seeded  │
│ interactive play  │    │ RNG, fast          │
│ + card images     │    │ bulk simulations   │
└───────────────────┘    └────────────────────┘
```

- **Interactive mode** (a human playing to practice a technique): `ApiShoe`, using the API's
  card images. A handful of requests per hand is fine.
- **Simulation mode** (run 100k hands of strategy A vs strategy B): `LocalShoe` with a
  seedable RNG so runs are reproducible and comparable. Card images can still come from the
  API's static URLs (or be cached locally).
- Optional: self-host the API with its Dockerfile if we want the real API without rate
  concerns.

## Being polite / caching

- Create one shoe per session and reuse its `deck_id`; reshuffle it instead of creating new
  decks.
- Batch draws (`count=4` for the initial deal).
- Cache card images (they're static; 52 PNGs/SVGs + back).
- Use the `remaining` value from draw responses instead of calling the info endpoint.
- On HTTP 404 "Deck ID does not exist", create a new shoe and continue.
- Always check `success`; some errors return HTTP 200.

## Open questions for when we build

- ~~Tech stack?~~ Decided in [`poc-agent-roles.md`](./poc-agent-roles.md): React + TypeScript +
  Vite + Tailwind, static on Netlify (required by the 21st.dev / React Bits UI components).
- Which house rules to support (S17/H17, DAS, surrender, 3:2 vs 6:5, number of decks)?
- Which techniques first: basic strategy trainer, Hi-Lo counting trainer, or a simulator
  comparing betting systems?
