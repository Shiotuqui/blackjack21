---
name: teaching-content
description: "Write plain-language explanations of blackjack techniques for onboarding, tooltips and 'why this move' hints. Used by Sal (blackjack-expert) with Juno (ux-designer)."
---

# Teaching content

Output: `docs/blackjack/teaching/` — `basic-strategy.md`, `hi-lo.md`, `why-hints.json`.

## Voice
Short, friendly, concrete. Grade-8 reading level. One idea per sentence. No hype.

## why-hints.json (one line per situation family, ≤ 90 chars)
```json
{
  "hard16_vs_7plus": "Dealer likely has 17+. Standing on 16 loses more often than hitting.",
  "hard12_vs_4to6": "Dealer's weak card busts often — let them take the risk.",
  "double11": "11 is your best double: many cards give you 21 or close.",
  "split8s": "16 is the worst hand; two hands starting at 8 do much better.",
  "never_split10s": "20 already wins most of the time — don't break it up.",
  "no_insurance": "Insurance pays 2:1 but a ten comes less than 1 in 3 times."
}
```
Also write: a 5-step onboarding for each technique, and a glossary (soft hand, true count, push…).
