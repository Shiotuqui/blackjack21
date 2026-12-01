---
name: motion-guidelines
description: "Define timing, easing and reduced-motion rules shared by design and code. Used by Juno (ux-designer) with Iris; implemented by Kai."
---

# Motion guidelines

Output: `docs/ux/motion.md` (tokens also land in Iris's `tokens.json` under `motion`).

| Token | Value | Use |
| --- | --- | --- |
| `motion.instant` | 100ms | press states, toggles |
| `motion.fast` | 180ms | flips, hint appear |
| `motion.base` | 240ms | card slide, panels |
| `motion.slow` | 400ms | result reveal, reshuffle |
| `ease.out` | cubic-bezier(0.2, 0.8, 0.2, 1) | entering |
| `ease.in` | cubic-bezier(0.4, 0, 1, 1) | leaving |
| `spring.card` | stiffness 400, damping 30 | Motion springs |

Rules: animate transform/opacity only (never blur or layout); nothing blocks input longer than
400ms; respect `prefers-reduced-motion` (replace movement with fades ≤ 120ms); one celebratory
animation at a time; no infinite loops except subtle background.
