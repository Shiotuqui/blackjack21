---
name: mcp-tooling-setup
description: "Decide and configure which tools and MCP servers each agent gets (least privilege). Used by Joker (meta-agent)."
---

# MCP & tooling setup

## Current allocation
| Agent | Extra tooling | How |
| --- | --- | --- |
| ui-designer | 21st.dev MCP / CLI (component search & install) | see `21st-dev-mcp` skill; needs the user's 21st API key |
| game-developer | npm, shadcn CLI, jsrepo | Bash |
| qa-engineer | Vitest, Playwright (pre-installed Chromium), axe | Bash |
| netlify-deployer | Netlify CLI | `npx netlify-cli`; token from env `NETLIFY_AUTH_TOKEN` |

## Adding an MCP server to one agent
In the agent frontmatter:
```yaml
mcpServers:
  - <server-name-from-.mcp.json>
```
Project-wide servers go in `.mcp.json` at the repo root. Never put API keys in the repo — use
environment variables / the environment's secret store.

## Principles
- Grant the minimum tools needed. Read-only reviewers don't need Bash.
- Document every change in `docs/poc-agent-roles.md`.
