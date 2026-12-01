---
name: card-table-visual-design
description: "Design the blackjack table, cards, chips and HUD in the glass visual language. Used by Iris (ui-designer)."
---

# Card table visual design

Output: `docs/ui/screens.md`

- **Background**: deep felt gradient (`felt.900` → `felt.700`) with 2–3 slow, blurred color blobs
  (teal, gold) — e.g. a React Bits background — so the glass has depth.
- **Table surface**: thin glass arc for dealer area, regular glass for player area; subtle
  "BLACKJACK PAYS 3 TO 2" label in secondary text.
- **Cards**: use the Deck of Cards API SVGs (`images.svg`; note AD = `aceDiamonds.svg`), radius 8px,
  soft shadow; back = `static/img/back.png` or a custom glass back. Card size: 64×90 phone, 96×134 desktop.
- **Chips**: flat circles with ring, values 5/25/100/500, accent gold for selected.
- **HUD (glass panels)**: hand totals (badge), hint panel (💡 + move + why), count panel (RC/TC +
  decks left meter), bankroll + bet.
- **Action bar**: thick glass dock with Hit/Stand/Double/Split (primary = accent), disabled state 40% opacity.
- **Result states**: win/lose/push/blackjack badges with icon + text.
Provide phone and desktop layouts for each screen in Juno's flows.
