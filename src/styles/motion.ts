// Motion tokens (Juno's docs/ux/motion.md, Iris's tokens.json `motion`). Seconds for Motion.
export const DUR = { instant: 0.1, fast: 0.18, base: 0.24, slow: 0.4, deal: 0.32, countup: 0.6, rmFade: 0.12 } as const;
export const STAGGER = { deal: 0.09, result: 0.12 } as const;
export const DELAY_MS = { dealerDraw: 350, nextHand: 400 } as const;
export const EASE_OUT = [0.2, 0.8, 0.2, 1] as const;
export const EASE_IN = [0.4, 0, 1, 1] as const;
export const EASE_STANDARD = [0.2, 0, 0, 1] as const;
export const SPRING_CARD = { type: 'spring', stiffness: 400, damping: 30 } as const;
export const SPRING_PRESS = { type: 'spring', stiffness: 600, damping: 35 } as const;
