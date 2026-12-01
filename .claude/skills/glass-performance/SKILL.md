---
name: glass-performance
description: "Keep blur, transparency and animations fast on mobile GPUs. Used by Iris (ui-designer) with Kai and Quinn."
---

# Glass performance

- ≤ 3–4 elements with `backdrop-filter` visible at once; keep them small (no full-screen blur over animated content).
- Never animate `backdrop-filter` or `filter: blur`; animate `transform`/`opacity` only.
- Animated backgrounds: low resolution canvas/WebGL, ≤ 30fps, pause when tab hidden or reduced motion.
- Use `will-change: transform` only during animation.
- Test on a mid-range phone profile (Chrome DevTools 4× CPU throttle): target 60fps during dealing.
- Lighthouse performance ≥ 90 on the deployed site.
