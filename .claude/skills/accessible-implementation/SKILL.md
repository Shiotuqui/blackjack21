---
name: accessible-implementation
description: "Implement accessibility in code: keyboard controls, ARIA live regions, focus management, contrast fallbacks. Used by Kai (game-developer)."
---

# Accessible implementation

- Real `<button>`s with labels; keyboard shortcuts (H/S/D/P/Enter/?/C) via one key handler, ignored while typing in inputs.
- `aria-live="polite"` region announces cards, totals and results; `assertive` only for errors.
- Focus moves to the action dock at the player's turn and to the result after settle.
- `:focus-visible` outline from tokens; never remove outlines.
- Images: `alt="${value} of ${suit}"`, face-down: "Face-down card".
- Implement `prefers-reduced-motion`, `prefers-reduced-transparency` and `@supports` fallbacks from Iris.
- Check with axe (Quinn) before reporting done.
