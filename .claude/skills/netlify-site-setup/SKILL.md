---
name: netlify-site-setup
description: "Set up the Netlify site connected to the GitHub repo with the right build settings. Used by Nova (netlify-deployer)."
---

# Netlify site setup

1. Netlify UI → Add new site → Import from Git → GitHub → this repo.
2. Build command `npm run build` · Publish directory `dist` · Node version via `NODE_VERSION` env (e.g. 22) or `.nvmrc`.
3. Production branch: `main`. Branch deploys: all (for previews).
4. Site name: e.g. `blackjack21-<suffix>` → `https://<name>.netlify.app`.
5. Document everything in `docs/deploy/netlify.md` (site name, URL, settings, who has access).
CLI alternative: `npx netlify-cli init` (needs the user's login/token).
