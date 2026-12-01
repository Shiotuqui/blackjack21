---
name: component-sourcing-reactbits-21st
description: "Choose interaction and component patterns from React Bits and 21st.dev that fit the UX specs, and hand them to the UI designer. Used by Juno (ux-designer)."
---

# Component sourcing: React Bits & 21st.dev

Output: `docs/ux/component-picks.md`

## Sources
- **React Bits** (<https://reactbits.dev>): 220+ animated React components — Text Animations,
  Animations, Components, Micro, Backgrounds. JS/TS × CSS/Tailwind variants. Install via shadcn or
  jsrepo CLI, or copy. License MIT + Commons Clause.
- **21st.dev** (<https://21st.dev>): 12,000+ React + Tailwind (shadcn registry) components, templates,
  themes. Install with `npx shadcn add <url>` or `npx 21st add`. Free tier ≈ 2 copies/day.

## Per pick, record
| UX need (MI-id/screen) | Candidate | Source URL | Why it fits | Concerns (perf, a11y, motion) |
|---|---|---|---|---|

Likely fits: animated count-up numbers (bankroll), text reveal (results), spotlight/tilt cards
(card hover on desktop), animated gradient backgrounds (behind glass), dock/menu, toasts, tooltips,
dialogs, sliders (simulation settings). Iris makes the final visual call.
