---
name: e2e-smoke-test
description: "Playwright smoke test that loads the app, plays a hand and runs a simulation. Used by Quinn (qa-engineer) and Nova after deploys."
---

# E2E smoke test

File: `e2e/smoke.spec.ts`. Run: `npx playwright test --trace off` (Chromium is pre-installed).
`BASE_URL` env selects local (`npm run preview`) or the Netlify URL.

Steps:
1. Open `/` → disclaimer visible, no console errors.
2. Place minimum bet → Deal → 2 player cards + dealer up card visible.
3. Press Stand (or keyboard `S`) → round ends with a result badge; bankroll changed or unchanged on push.
4. Toggle hints → hint panel shows a move.
5. Open Simulation → run 1,000 hands → results table appears.
Mock the API in CI runs (route fixture) to avoid hitting the live service; one unmocked run post-deploy.
