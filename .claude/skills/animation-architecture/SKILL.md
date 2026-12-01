---
name: animation-architecture
description: "Define one consistent motion approach with shared tokens and central reduced-motion handling. Used by Atlas (architect) with Juno and Iris."
---

# Animation architecture

- Library: **Motion** (`motion/react`, formerly Framer Motion) for component animation; CSS transitions
  for simple hover/press. React Bits components may bring GSAP/ogl — allow only after an ADR.
- Tokens: durations/easings from `tokens.json` → `src/styles/motion.ts`.
- Reduced motion: one `useReducedMotionPref()` hook (OS setting + in-app toggle) and `<MotionConfig reducedMotion="user">` at the root.
- Animations are driven by engine UI events (see `state-management`); a queue serializes dealing
  so cards arrive in order; "fast deal" setting scales durations.
- Simulation mode renders no per-card animation.
