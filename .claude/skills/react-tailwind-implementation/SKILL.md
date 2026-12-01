---
name: react-tailwind-implementation
description: "Build screens in React + Tailwind from design tokens and install 21st.dev / React Bits components via the shadcn CLI. Used by Kai (game-developer)."
---

# React + Tailwind implementation

## Project bootstrap (when Atlas approves)
```bash
npm create vite@latest . -- --template react-ts
npm i -D tailwindcss @tailwindcss/vite vitest @testing-library/react jsdom
npm i motion
npx shadcn@latest init
```
(Check current Tailwind/shadcn setup docs at install time.)

## Rules
- Tokens from `docs/ui/tokens.json` → Tailwind theme / `src/styles/tokens.css`; no stray hex values.
- Glass utilities (`.glass-thin/.glass/.glass-thick`) defined once.
- Add components per `docs/ui/components.md` using the listed command; keep the source/license header.
- Components are small and typed; screen components read state, presentational ones get props.
- `npm run build` and `npm test` must pass before reporting.
