---
name: ux-review
description: "Review a build against the journey map, flows and micro-interaction specs, and file prioritized issues. Used by Juno (ux-designer)."
---

# UX review

Input: preview URL (from Nova) or local build; specs in `docs/ux/`.
Output: `docs/ux/reviews/<YYYY-MM-DD>.md`

1. Walk the journey as each persona (first visit → simulation results).
2. Check every MI-id: trigger, timing (±50ms is fine), reduced-motion variant.
3. Run the heuristics and accessibility checklists.
4. Time "first hand completed without help".
5. Issues table: ID · screen · observed · expected (spec link) · severity (blocker/major/minor/cosmetic) · owner (Kai/Iris).
End with the top 3 things to fix first.
