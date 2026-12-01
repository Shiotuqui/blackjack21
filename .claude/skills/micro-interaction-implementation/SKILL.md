---
name: micro-interaction-implementation
description: "Implement Juno's micro-interaction specs with Motion and CSS, honoring reduced motion. Used by Kai (game-developer)."
---

# Micro-interaction implementation

For each MI-id in `docs/ux/micro-interactions.md`:
1. Subscribe to the matching engine UI event (`cardDealt`, `handBusted`, …).
2. Implement with Motion (`<motion.div>` / `animate`) using duration/easing tokens.
3. Animate only `transform` and `opacity`.
4. Provide the reduced-motion variant (fade ≤ 120ms) via `useReducedMotion` / `MotionConfig`.
5. Ensure input isn't blocked > 400ms; queue card animations in deal order.
6. Add the MI-id as a comment and a `data-mi="MI-03"` attribute for QA.

Example card flip:
```tsx
<motion.div initial={{ x: -120, y: -80, opacity: 0, rotateY: 180 }}
  animate={{ x: 0, y: 0, opacity: 1, rotateY: faceUp ? 0 : 180 }}
  transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }} />
```
