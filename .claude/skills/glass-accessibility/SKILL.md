---
name: glass-accessibility
description: "Keep glassmorphic UI legible and accessible: contrast over blur, fallbacks for reduced transparency and unsupported blur. Used by Iris (ui-designer)."
---

# Glass accessibility

- **Contrast**: body text ≥ 4.5:1, large text/icons ≥ 3:1, measured against the *worst-case*
  background behind the glass. If it fails, add a scrim (`bg-black/30`) under text or increase glass thickness.
- Never place small text directly over the animated background.
- **Reduced transparency**: `@media (prefers-reduced-transparency: reduce)` → near-opaque panels
  (`rgba(15,30,25,0.92)`), no blur.
- **No backdrop-filter support**: `@supports not (backdrop-filter: blur(1px))` → same opaque fallback.
- **Focus**: 2px outline `accent` + 2px offset, visible on glass.
- **High contrast / forced colors**: `@media (forced-colors: active)` → borders visible, no reliance on shadows.
Record contrast checks in `docs/ui/reviews/`.
