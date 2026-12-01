---
name: accessibility-testing
description: "Test accessibility: axe scans, keyboard-only play, contrast over glass, reduced motion. Used by Quinn (qa-engineer)."
---

# Accessibility testing

1. `@axe-core/playwright` scan on every screen → 0 serious/critical violations.
2. Keyboard-only: complete a round with H/S/D/P/Enter; focus always visible.
3. Screen-reader text: assert `aria-live` region receives card/result messages.
4. Contrast: spot-check text on glass over the brightest background area (≥ 4.5:1).
5. `reducedMotion: 'reduce'` context → no transforms longer than 120ms; game fully playable.
6. Touch targets ≥ 44px on phone viewport.
Report in `docs/qa/<date>-report.md`.
