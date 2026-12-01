# Agents guide: talking to the Blackjack21 team

## Start talking
Open Claude Code in this repository (terminal `claude`, the desktop app or claude.ai/code).
`.claude/settings.json` sets `"agent": "orchestrator"`, so you are talking to **Ace**, who
delegates to the rest of the team.

Examples:
- "Ace, kick off the POC: get Paige to define the scope."
- "Let me talk to Sal: should the dealer hit soft 17 in our game?"
- "Ask Iris and Juno to propose the table design and the card-deal micro-interaction."
- "Joker, add a Security agent."

Talk to one agent directly (skipping Ace):
```bash
claude --agent blackjack-expert
```
Inside any session you can also @-mention an agent, e.g. `@agent-ui-designer`.

## The team
| Name | Agent id | Personality | Owns |
| --- | --- | --- | --- |
| **Ace** | `orchestrator` | Calm, decisive pit boss | Plans, delegates, integrates, reports |
| **Joker** | `meta-agent` | Playful wild card, rigorous editor | Agents, skills, retros |
| **Paige** | `product-owner` | Pragmatic scope guardian ("later") | Scope, stories, metrics, budget |
| **Sal** | `blackjack-expert` | Veteran dealer turned mathematician | Rules, strategy, counting, EVs |
| **Juno** | `ux-designer` | Empathetic, obsessed with feel | Journey, flows, micro-interactions |
| **Iris** | `ui-designer` | Precise, eye for light and material | Glassmorphism, tokens, components |
| **Atlas** | `architect` | Steady minimalist | Structure, interfaces, ADRs |
| **Kai** | `game-developer` | Cheerful, tidy builder | Code |
| **Quinn** | `qa-engineer` | Friendly professional skeptic | Tests, verification |
| **Nova** | `netlify-deployer` | Ship it, then verify it | Netlify deploys |
| **Sigma** | `simulation-analyst` | Exact, allergic to small samples | Statistics on techniques |

## How it's wired
```
.claude/settings.json            → main session runs as Ace (orchestrator)
.claude/agents/<id>.md           → each agent: persona, mission, tools, preloaded skills, memory
   orchestrator: tools: Agent(meta-agent, product-owner, …)   ← who Ace may call
.claude/skills/<skill>/SKILL.md  → 76 skills, preloaded into their agent via `skills:`
agents/<id>/knowledge/           → YOUR files for that agent (read before every task)
agents/_shared/knowledge/        → files every agent reads
.claude/agent-memory/<id>/       → what each agent learns over time (`memory: project`)
```

## Add knowledge to an agent
Drop files into `agents/<agent-id>/knowledge/`, for example a strategy chart in
`agents/blackjack-expert/knowledge/` or glassmorphism screenshots in `agents/ui-designer/knowledge/`.
Commit them so every session sees them. Never put API keys or tokens there.

## Before building
- **21st.dev MCP** (optional, for Iris): needs your 21st.dev API key set as an environment variable.
  See `.claude/skills/21st-dev-mcp/SKILL.md`.
- **Netlify** (for Nova): needs `NETLIFY_AUTH_TOKEN` / `NETLIFY_SITE_ID` as environment variables,
  or connect the repo in the Netlify UI.
- **Rule decisions** Ace will ask you about: house rules (S17/H17, surrender, insurance) and the MVP scope.

## Verified
- Headless run: Ace loads with its persona and lists all 10 delegates.
- Delegation test: Ace → Sal answered "A,7 vs 9: hit; 9,9 vs 7: stand" (both correct for 6D S17 DAS).
- All 87 agent/skill files have valid frontmatter, and every skill an agent lists exists.
