---
name: micro-interaction-design
description: "Specify each micro-interaction with trigger, rules, feedback and loops, plus timing, for the blackjack game. Used by Juno (ux-designer); implemented by Kai."
---

# Micro-interaction design

Output: `docs/ux/micro-interactions.md` — one block per interaction (Saffer's model):

```markdown
### MI-03 Card deal
Trigger: dealer deals (system) / Hit pressed (user)
Rules: card travels from shoe to hand slot; face-down for hole card; deal order P-D-P-D
Feedback: 220ms ease-out slide + 180ms 3D flip; soft shadow lands; total counter ticks up
Loops & modes: 90ms stagger between initial cards; reduced motion → 120ms fade, no flip
Source idea: React Bits (animations) / custom Motion
Acceptance: total updates after flip completes; never blocks next input > 400ms
```

## Required set
MI-01 Bet chip select/slide · MI-02 Deal button press (depth) · MI-03 Card deal/flip ·
MI-04 Hand total tick · MI-05 Bust (shake 2px + red tint) · MI-06 Blackjack (glow + sparkle) ·
MI-07 Win/Lose/Push reveal · MI-08 Hint appear/confirm/correct · MI-09 Running count pulse ·
MI-10 Shoe penetration meter · MI-11 Reshuffle · MI-12 Bankroll count-up · MI-13 Simulation progress ·
MI-14 Results chart reveal · MI-15 Streak milestone.
