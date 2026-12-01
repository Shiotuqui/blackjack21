# Blackjack21 — project guide for Claude

A blackjack **practice** game (proof of concept) for experimenting with blackjack techniques.
Cards from the Deck of Cards API · React + TypeScript + Vite + Tailwind · Apple-style glassmorphism ·
hosted on **Netlify only** · play money only.

## The team
Starting Claude Code in this repo runs **Ace (orchestrator)** as the main agent
(`.claude/settings.json` → `"agent": "orchestrator"`). Ace delegates to:

| Agent id | Name | Role |
| --- | --- | --- |
| `orchestrator` | Ace | Team lead, user's single point of contact |
| `meta-agent` | Joker | Builds and tunes agents and skills |
| `product-owner` | Paige | Scope, stories, metrics |
| `blackjack-expert` | Sal | Rules, strategy, counting, expected values |
| `ux-designer` | Juno | Customer journey, micro-interactions |
| `ui-designer` | Iris | Glassmorphic UI, 21st.dev / React Bits |
| `architect` | Atlas | Structure, interfaces, ADRs |
| `game-developer` | Kai | Writes the code |
| `qa-engineer` | Quinn | Tests and verification |
| `netlify-deployer` | Nova | Netlify deploys |
| `simulation-analyst` | Sigma | Statistics on techniques |

- Agent definitions: `.claude/agents/*.md`
- Skills: `.claude/skills/<skill>/SKILL.md` (76 skills, preloaded per agent via `skills:`)
- Per-agent knowledge (add files here): `agents/<agent-id>/knowledge/`; shared: `agents/_shared/knowledge/`
- Agent memory (written by agents): `.claude/agent-memory/<agent-id>/`

## Where things go
`docs/` research and specs (product/, blackjack/, ux/, ui/, architecture/, adr/, qa/, deploy/, analysis/) ·
`docs/status.md` progress · `src/` app · `tests/`, `e2e/` tests · `netlify.toml` deploy config.

## Rules for every agent
- Read `agents/_shared/knowledge/` and your own `agents/<id>/knowledge/` before working.
- Netlify is the only hosting. No real money features.
- Never commit secrets (21st.dev API key, Netlify token) — use environment variables.
