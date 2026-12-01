---
name: edge-case-catalog
description: "Catalog tricky blackjack scenarios that the engine and tests must handle. Used by Sal (blackjack-expert); consumed by Quinn and Kai."
---

# Edge-case catalog

Output: `docs/blackjack/edge-cases.md` — each case with setup (card codes), expected result.

Must include:
1. Player BJ vs dealer BJ → push.
2. Dealer A up, insurance taken, dealer BJ → insurance pays 2:1, main bet loses.
3. Split aces → one card each; A+K after split = 21, paid 1:1 (not 3:2).
4. Resplit pairs up to 4 hands; DAS on each.
5. Double on soft hand (A,6 vs 4) then total becomes hard.
6. Multiple aces: A,A,9 = 21 soft; A,A,A,A,6 = 20.
7. Dealer soft 17 (A,6) → stands under S17, hits under H17.
8. Player busts on all split hands → dealer doesn't need to draw.
9. Reshuffle when cut card reached mid-round → finish round, then shuffle.
10. API returns `success:false` / short draw at end of shoe.
11. Bankroll < min bet → game over state.
12. Ten-value codes: `0H` is a ten (Deck of Cards API quirk).
Use partial decks (`/api/deck/new/shuffle/?cards=AS,KD,...`) or a stacked LocalShoe to reproduce.
