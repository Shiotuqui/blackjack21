---
name: post-deploy-check
description: "Verify a Netlify deploy is healthy: page loads, API works, smoke test and Lighthouse pass. Used by Nova (netlify-deployer)."
---

# Post-deploy check

1. `curl -sI <url>` → 200, CSP and cache headers present.
2. Run Quinn's smoke test: `BASE_URL=<url> npx playwright test e2e/smoke.spec.ts --trace off`.
3. Browser console: no CSP violations, no errors.
4. Lighthouse mobile ≥ 90 performance.
5. Report: URL, deploy id, results, rollback target (previous deploy id).
