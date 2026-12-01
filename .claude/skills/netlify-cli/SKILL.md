---
name: netlify-cli
description: "Deploy, inspect and roll back with the Netlify CLI. Used by Nova (netlify-deployer)."
---

# Netlify CLI

Auth via env: `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID` (never committed).
```bash
npx netlify-cli status
npx netlify-cli deploy --build                 # draft deploy → unique URL
npx netlify-cli deploy --build --prod          # production (only with approval)
npx netlify-cli env:list
npx netlify-cli logs:deploy
```
Rollback: Netlify UI → Deploys → pick a previous deploy → "Publish deploy".
If netlify.com is blocked from this cloud environment, hand the user these commands or use Git-based deploys (push to `main`).
