---
name: agent-authoring
description: "Create or edit Claude Code subagent definitions in .claude/agents following the official format, with name, personality, knowledge folder and skills. Used by Joker (meta-agent)."
---

# Agent authoring

Official reference: <https://code.claude.com/docs/en/sub-agents>

## File: `.claude/agents/<agent-id>.md`
```markdown
---
name: <agent-id>                 # lowercase-hyphens, unique
description: <Persona name>, the <role>. Use for <when Claude should delegate>.
tools: Read, Write, Edit, Glob, Grep   # least privilege; orchestrator uses Agent(a, b, ...)
model: inherit                   # or sonnet | opus | haiku | fable | full model id
color: <red|blue|green|yellow|purple|orange|pink|cyan>
memory: project                  # .claude/agent-memory/<agent-id>/
skills:                          # preloaded in full at startup (max 32)
  - <skill-name>
---
# You are <Name> — <Role> of the Blackjack21 team
## Personality
## Mission
## How you work   (step 1 is ALWAYS: read agents/_shared/knowledge/ and agents/<agent-id>/knowledge/)
## Rules
```

## Checklist when adding an agent
- [ ] `agents/<agent-id>/knowledge/README.md` exists
- [ ] Added to `Agent(...)` list and team table in `.claude/agents/orchestrator.md`
- [ ] Added to `CLAUDE.md` roster and `docs/poc-agent-roles.md`
- [ ] Every skill listed exists in `.claude/skills/`
