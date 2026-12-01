---
name: static-react-architecture
description: "Define the React + TypeScript + Vite + Tailwind static architecture deployed on Netlify. Used by Atlas (architect)."
---

# Static React architecture

Output: `docs/architecture/overview.md`, `docs/architecture/folder-structure.md`

## Stack
Vite + React + TypeScript (strict) + Tailwind CSS + Motion (animations) + Vitest + Playwright.
Build: `npm run build` → `dist/` (static) → Netlify. No server unless an ADR says so.

## Folder structure
```
src/
  engine/        # pure TS: cards, hand, rules, round state machine — no React/DOM
  shoe/          # Shoe interface, ApiShoe, LocalShoe
  strategy/      # strategy plug-ins: basicStrategy, hiLo, deviations (data from docs/blackjack)
  sim/           # simulation runner + worker
  ui/            # screens and feature components
  components/ui/ # copied-in 21st.dev / React Bits / shadcn components
  styles/        # tokens.css, glass utilities
  lib/           # small helpers
tests/  e2e/  public/
```
Rules: `engine`, `shoe`, `strategy`, `sim` never import from `ui` or React.
