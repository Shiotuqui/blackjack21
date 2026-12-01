---
name: user-stories
description: "Write user stories with Given/When/Then acceptance criteria for the blackjack POC. Used by Paige (product-owner)."
---

# User stories

Output: `docs/product/user-stories.md`

## Format
```markdown
### US-01 Basic strategy hint
As a beginner, I want to see the recommended move before I act, so that I learn basic strategy.
**Acceptance criteria**
- Given hint mode is on, When my turn starts, Then the hint shows the move from Sal's table for my hand vs the dealer up card.
- Given I choose a different move, When I act, Then I see "Basic strategy says: <move>" with a one-line why.
**Priority:** must · **Size:** S/M/L · **Owner notes:** Sal (table), Juno (feedback pattern)
```

Rules: one user value per story; criteria are testable by Quinn; IDs are stable (US-NN);
link stories to journey stages in Juno's map.
