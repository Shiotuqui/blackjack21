# Agent knowledge folders

Each agent has its own folder: `agents/<agent-id>/knowledge/`. Drop files there (Markdown, text,
JSON, CSV, images, PDFs) and that agent reads them before every task. Files in
`agents/_shared/knowledge/` are read by **all** agents.

| Folder | Agent |
| --- | --- |
| `orchestrator/` | Ace — orchestrator |
| `meta-agent/` | Joker — meta agent |
| `product-owner/` | Paige — product owner |
| `blackjack-expert/` | Sal — blackjack expert |
| `ux-designer/` | Juno — UX designer |
| `ui-designer/` | Iris — UI designer (glassmorphism) |
| `architect/` | Atlas — architect |
| `game-developer/` | Kai — game developer |
| `qa-engineer/` | Quinn — QA engineer |
| `netlify-deployer/` | Nova — Netlify deployment |
| `simulation-analyst/` | Sigma — simulation analyst |

Don't put secrets (API keys, tokens) in these folders — they are committed to git.
