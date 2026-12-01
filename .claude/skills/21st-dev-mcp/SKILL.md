---
name: 21st-dev-mcp
description: "Use 21st.dev's MCP server or CLI from the agent to search, preview and install components. Used by Iris (ui-designer)."
---

# 21st.dev MCP / CLI

21st.dev offers an MCP server ("Magic") and CLI so agents can search and pull components.

## Setup (needs the user's 21st.dev API key — never commit it)
1. User gets a key from their 21st.dev account (Magic / API keys page).
2. Add the server to `.mcp.json` (check the current command on 21st.dev docs), e.g.
   ```json
   { "mcpServers": { "magic": { "command": "npx", "args": ["-y", "@21st-dev/magic@latest"], "env": { "API_KEY": "${TWENTYFIRST_API_KEY}" } } } }
   ```
   and set `TWENTYFIRST_API_KEY` in the environment, not in git.
3. Ask Joker to add `mcpServers: [magic]` to the ui-designer agent.

## Without MCP
Browse <https://21st.dev>, use "Copy prompt" or `npx shadcn@latest add <url>` / `npx 21st add`.

## Limits
Free tier ≈ 2 copies/installs per day → batch picks; paid plan needs Paige's approval.
