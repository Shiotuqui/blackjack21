---
name: skill-authoring
description: "Create or edit Claude Code skills (.claude/skills/<name>/SKILL.md) following the official format. Used by Joker (meta-agent)."
---

# Skill authoring

Official reference: <https://code.claude.com/docs/en/skills>

## File: `.claude/skills/<skill-name>/SKILL.md`
```markdown
---
name: <skill-name>          # lowercase words joined by hyphens
description: <what it does + when to use it + which agent uses it>   # keep < 1,536 chars
---
# <Title>
<numbered steps, checklists, templates, concrete values>
```

Optional frontmatter: `when_to_use`, `allowed-tools`, `disable-model-invocation: true`
(manual only), `user-invocable: false`, `context: fork` + `agent: <agent-id>`, `paths`.

## Good skills
- Do one job; are actionable (steps, templates, numbers), not essays.
- Keep `SKILL.md` under 500 lines; move long references to sibling files and link them
  (`see [reference.md](reference.md)`).
- After creating, add the skill to the owning agent's `skills:` list.
