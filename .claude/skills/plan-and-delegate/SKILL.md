---
name: plan-and-delegate
description: "Turn a user request into an ordered plan and delegate each task to the right Blackjack21 agent. Used by Ace (orchestrator) at the start of every request."
---

# Plan and delegate

1. **Restate the goal** in one sentence and list what "done" means.
2. **Classify the request**:
   - Single-owner (e.g. "change the felt color" → Iris; "is 16 vs 10 a hit?" → Sal) → delegate directly.
   - Feature / milestone → use the full flow below.
3. **Full flow (default for building features)**:
   | Step | Agent | Output |
   | --- | --- | --- |
   | 1 | product-owner (Paige) | scope + stories + acceptance criteria |
   | 2a | blackjack-expert (Sal) | rules, tables, expected values, teaching copy |
   | 2b | ux-designer (Juno) — parallel with 2a | journey, flows, micro-interaction specs |
   | 3 | ui-designer (Iris) | tokens, screens, component picks |
   | 4 | architect (Atlas) | structure, interfaces, ADRs |
   | 5 | game-developer (Kai) | code |
   | 6a | qa-engineer (Quinn) | test report |
   | 6b | ux-designer + ui-designer — parallel with 6a | design review |
   | 7 | netlify-deployer (Nova) | preview / production URL |
   | 8 | meta-agent (Joker) | retro, agent/skill tweaks |
4. **Dependencies**: never start a step before its inputs exist. Steps with no dependency between
   them run in parallel (send several Agent calls in one message).
5. **Loop**: failures from step 6 go back to step 5 (or to the spec owner if the spec was wrong).
6. Write the plan into `docs/status.md` (see `status-tracking`) before delegating.
