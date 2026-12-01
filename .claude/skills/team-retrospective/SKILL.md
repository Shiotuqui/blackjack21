---
name: team-retrospective
description: "Run a retrospective after a milestone and propose changes to the agent team. Used by Joker (meta-agent) at the end of the POC flow."
---

# Team retrospective

1. Read `docs/status.md`, QA reports, UX/UI reviews and the git log for the milestone.
2. Answer:
   - What went well? (keep)
   - Where did hand-offs fail or get re-done? (fix the brief/skill)
   - Which agent was idle or overloaded? (merge/split)
   - Which skill was never used? (retire or rewrite)
3. Propose ≤ 5 concrete changes, each with the file to edit.
4. Apply approved changes (`agent-authoring`, `skill-authoring`).
5. Write `docs/agents/retros/<date>.md`.
