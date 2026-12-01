---
name: prompt-review
description: "Audit agent and skill prompts for vagueness, overlap, missing hand-offs and tool over-grants. Used by Joker (meta-agent)."
---

# Prompt review

For each agent/skill check:
1. **Trigger clarity** — does the `description` say exactly when to use it? Would Ace pick it?
2. **Ownership** — exactly one agent owns each deliverable; no two agents write the same file.
3. **Inputs/outputs** — paths are explicit; outputs match what downstream agents read.
4. **Actionability** — steps, templates, numbers; no vague "make it good".
5. **Least privilege** — tools match the job.
6. **Persona consistency** — name/personality/voice match the roster.
7. **Evidence** — review recent outputs (docs/, docs/qa/) for failures the prompt could prevent.

Output: `docs/agents/reviews/<date>.md` with findings and the concrete edits made.
