---
name: design-dev-handoff
description: "Ensure UX and UI specs reach the developer complete, and that builds go back to UX/UI for review. Used by Ace between design and build steps."
---

# Design → dev handoff

## Before Kai starts, confirm these exist
- `docs/ux/flows.md` — every screen and state
- `docs/ux/micro-interactions.md` — trigger/rules/feedback/loops + timings per interaction
- `docs/ui/tokens.json` — colors, glass levels, blur, radius, spacing, motion durations
- `docs/ui/components.md` — each component's source (21st.dev / React Bits), install command, license
- `docs/ui/screens.md` — layout per breakpoint

Missing anything → send it back to the owner (Juno or Iris) before briefing Kai.

## After Kai finishes
1. Ask Nova for a deploy preview URL (or local `npm run dev` instructions).
2. Brief Juno (`ux-review`) and Iris (`ui-review`) in parallel with the URL/build and their specs.
3. Merge their issues into one prioritized list (blocker → cosmetic) for Kai.
