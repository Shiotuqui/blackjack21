---
name: adr-writing
description: "Record architecture decisions as short ADRs in docs/adr. Used by Atlas (architect) and anyone proposing a structural change."
---

# ADR writing

File: `docs/adr/NNNN-kebab-title.md` (NNNN = next number).

```markdown
# NNNN. <Decision title>
Date: YYYY-MM-DD · Status: proposed | accepted | superseded by NNNN
## Context
<forces, constraints (Netlify only, POC), options considered>
## Decision
<what we chose>
## Consequences
<good, bad, follow-ups>
```
Seed ADRs: 0001 React+TS+Vite+Tailwind static on Netlify · 0002 Shoe abstraction (API vs local) ·
0003 Hands kept client-side (no API piles) · 0004 Motion for animations.
