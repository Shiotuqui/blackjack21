---
name: learning-loop-design
description: "Design how hints, mistakes and progress teach techniques without nagging. Used by Juno (ux-designer) with Sal's teaching content."
---

# Learning loop design

Output: `docs/ux/learning-loop.md`

## Loop
Decide → Act → Feedback → Understand (why) → Try again → See progress.

## Decisions to specify
- **Hint modes**: Always · On demand (tap 💡 / key `?`) · After move (quiz mode) · Off.
- **Mistake feedback**: subtle, non-blocking toast/badge: "Basic strategy: Stand · why?"; never a modal mid-round.
- **Counting practice**: hide count by default; "check my count" prompt every N hands; reveal true count with a short explanation.
- **Progress**: accuracy % this session, streak of correct decisions, per-situation weak spots ("soft 18 vs 9").
- **Positive reinforcement**: small celebratory micro-interaction on streak milestones (5, 10, 25) — not on every move.
Use Sal's `why-hints.json` for copy.
