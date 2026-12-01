# 0001. React + TypeScript + Vite + Tailwind, static on Netlify
Date: 2026-12-01 · Status: accepted
## Context
POC, Netlify is the only host, UI components come from 21st.dev / React Bits (React + Tailwind). No server-side needs.
## Decision
Vite 8 + React + TS strict + Tailwind v4 (`@tailwindcss/vite`) + Vitest. `npm run build` → `dist/`, published by Netlify.
No router (two tabs via state), no chart library (SVG), no serverless functions.
## Consequences
Cheap, fast, cacheable deploy; any future server need (e.g. API proxy) requires a new ADR. Bundle budget 200 KB gz.
