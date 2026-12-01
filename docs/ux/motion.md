# Motion tokens — first draft (Juno → Iris tokens.json `motion`, Kai)

| Token | Value | Use |
|---|---|---|
| `motion.instant` | 100ms | press states, toggles, chip press |
| `motion.fast` | 180ms | card flip, total tick, hint appear, count pulse |
| `motion.base` | 240ms | card slide, chip slide, result chip, panels, shoe meter |
| `motion.slow` | 400ms | blackjack glow in, reshuffle, sheets |
| `motion.countup` | 600ms | bankroll count-up (non-blocking) |
| `stagger.deal` | 90ms | between initial cards |
| `stagger.result` | 120ms | between split-hand results |
| `delay.dealerDraw` | 350ms | pause between dealer cards |
| `ease.out` | cubic-bezier(0.2, 0.8, 0.2, 1) | entering |
| `ease.in` | cubic-bezier(0.4, 0, 1, 1) | leaving |
| `spring.card` | stiffness 400, damping 30 | card slide (Motion) |
| `spring.press` | stiffness 600, damping 35 | button release |
| `rm.fade` | 120ms linear opacity | every reduced-motion replacement |

Rules: transform/opacity only (no animated blur/layout); nothing blocks input > 400ms; honor
`prefers-reduced-motion` plus an in-app Motion toggle in the About sheet; one celebration at a time;
only infinite loop allowed is the slow background gradient (≥ 20s cycle, paused under RM).
