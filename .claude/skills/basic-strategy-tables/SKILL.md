---
name: basic-strategy-tables
description: "Provide the basic strategy tables for the chosen house rules in machine-readable form. Used by Sal (blackjack-expert); consumed by Kai (hints) and Quinn (verification)."
---

# Basic strategy tables

Output: `docs/blackjack/strategy/basic-strategy.json` (+ human-readable `.md`).
Full default table (6 decks, S17, DAS, no surrender, 3:2): see [reference.md](reference.md).

## JSON shape
```json
{
  "rules": "6D-S17-DAS-NS",
  "codes": { "H": "hit", "S": "stand", "D": "double else hit", "Ds": "double else stand", "P": "split" },
  "dealer": ["2","3","4","5","6","7","8","9","10","A"],
  "hard":  { "8": ["H","H",...], ... },
  "soft":  { "A2": [...], ... },
  "pairs": { "2,2": [...], ... }
}
```

## Lookup order
pairs (if splittable now) → soft → hard. If D/Ds isn't allowed (3+ cards), use the fallback.
If rules change (H17, surrender), regenerate from a trusted source and note it.
