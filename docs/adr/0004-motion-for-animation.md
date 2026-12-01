# 0004. Motion for animations
Date: 2026-12-01 · Status: accepted
## Context
Deal/flip/chip micro-interactions are needed; GSAP/ogl from React Bits would add weight.
## Decision
`motion` (`motion/react`) for component animation; CSS transitions for hover/press. Tokens in `styles/motion.ts`.
`<MotionConfig reducedMotion="user">` + `useReducedMotionPref`. Animations react to `state.events`; the controller
paces dealer draws, so animations never decide game logic. Simulation renders no per-card animation.
GSAP/ogl/three only with a new ADR.
## Consequences
One animation library (~30–40 KB gz); deal pacing lives in the controller, not in components.
