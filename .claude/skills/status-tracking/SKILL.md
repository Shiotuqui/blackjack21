---
name: status-tracking
description: "Keep docs/status.md as the single source of truth for project progress. Used by Ace after planning and after every delegated task."
---

# Status tracking

Maintain `docs/status.md`:

```markdown
# Status — <milestone>
_Updated: YYYY-MM-DD_

## Now
- [ ] <task> — <agent> — <state: todo | doing | blocked | review | done>

## Done
- [x] <task> — <agent> — <link to output>

## Decisions
- YYYY-MM-DD — <decision> — <who decided> — <link to ADR/doc>

## Waiting on the user
- <question>
```

Rules: update after every delegation result; never mark done without a verified output;
keep it short (move old items to `docs/status-archive.md` when long).
