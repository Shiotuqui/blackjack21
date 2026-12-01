---
name: handoff-brief
description: "Write a self-contained brief for a sub-agent so it can work without the conversation history. Used by Ace before every Agent call."
---

# Handoff brief

Subagents start with **no memory of this conversation**. Every brief must stand alone.

## Template
```
Goal: <one sentence>
Context: <why this matters, decisions already made, user preferences>
Inputs: <files to read, with paths>
Task: <numbered steps or questions>
Output: <exact files to write / format to return>
Done when: <checkable criteria>
Constraints: Netlify only; React+TS+Vite+Tailwind; education only; <task-specific>
Don't: <out-of-scope things>
```

## Tips
- Quote the user's exact words when they specified something (colors, tools, rules).
- Give paths, not summaries, for long documents.
- Ask for a short structured reply: summary, files changed, open questions.
