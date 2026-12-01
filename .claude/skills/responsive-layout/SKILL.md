---
name: responsive-layout
description: "Lay out the blackjack table phone-first and scale up to tablet and desktop. Used by Iris (ui-designer)."
---

# Responsive layout

Breakpoints (Tailwind): base (phone ≤ 639) · `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280.

- **Phone (portrait)**: vertical stack — dealer top, player middle, HUD collapsed into chips/badges,
  action dock pinned bottom (thumb zone), safe-area insets (`env(safe-area-inset-bottom)`).
- **Tablet**: table centered, hint + count panels beside the player hand.
- **Desktop**: table max-width 1100px; side glass panel for stats/simulation; hover states and tilt.
- No horizontal scroll at 360px width; 16px side gutters.
- Cards scale with `clamp()`; text never below 13px.
