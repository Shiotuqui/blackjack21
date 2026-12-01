---
name: deploy-previews
description: "Use Netlify deploy previews per branch/PR so UX/UI and QA can review before merging. Used by Nova (netlify-deployer)."
---

# Deploy previews

- Enable Deploy Previews for pull requests and Branch deploys for all branches.
- Preview URL pattern: `https://deploy-preview-<PR>--<site>.netlify.app` / `https://<branch>--<site>.netlify.app`.
- After each preview: give the URL to Ace → Juno (ux-review), Iris (ui-review), Quinn (e2e against `BASE_URL`).
- Production = merge to `main` only after reviews pass and the user approves.
