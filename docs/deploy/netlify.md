# Deploying Blackjack21 to Netlify

Netlify is the only host. All build settings live in `/netlify.toml` (build `npm run build`,
publish `dist`, Node 22, SPA fallback, cache and security headers incl. CSP). No tokens or
environment variables are needed — the app only calls the public Deck of Cards API.

## Option A (recommended): import from GitHub

1. Sign in at https://app.netlify.com.
2. **Add new site → Import an existing project → GitHub**, authorize, pick `Shiotuqui/blackjack21`.
3. Branch to deploy: `main`. Leave build command / publish directory as detected — Netlify reads
   them from `netlify.toml` (should show `npm run build` and `dist`).
4. Click **Deploy**. When it finishes you get `https://<random-name>.netlify.app`.
5. Optional: **Site configuration → Change site name** → e.g. `blackjack21-<suffix>`.
6. Optional (previews): **Site configuration → Build & deploy → Branches and deploy contexts** →
   Deploy Previews on for PRs, Branch deploys = All. Preview URLs:
   `https://deploy-preview-<PR>--<site>.netlify.app` and `https://<branch>--<site>.netlify.app`.

Every push to `main` now redeploys production automatically.

## Option B: drag and drop (no Git connection)

1. Locally, in the repo root: `npm ci && npm run build` (Node 22).
2. Open https://app.netlify.com/drop and drag the **`dist/`** folder onto the page.
3. Note: `netlify.toml` is NOT applied to drag-and-drop deploys (no SPA redirect, no headers).
   To get them anyway, copy the rules into `dist/` before dropping — or prefer Option A.
   Re-deploy by dropping a new `dist/` on the site's **Deploys** tab.

## Post-deploy checklist

- [ ] Page loads (HTTP 200), no blank screen; hard-refresh on a deep URL also loads (SPA fallback).
- [ ] **Deal** works: a new shoe/draw is fetched from deckofcardsapi.com.
- [ ] Card images display (SVGs from `deckofcardsapi.com/static/img/`).
- [ ] **Simulate** runs to completion (Web Worker loads from `/assets`).
- [ ] DevTools Console: no errors and no `Content-Security-Policy` violations.
- [ ] Headers (Option A): `curl -sI https://<site>.netlify.app` shows `content-security-policy`;
      an `/assets/*.js` file shows `cache-control: public, max-age=31536000, immutable`.
- [ ] Optional: Lighthouse (mobile) performance >= 90.

If the console shows a CSP violation, report the blocked URL/directive to Nova; the fix is a
one-line change to the `Content-Security-Policy` value in `netlify.toml`.

## Rollback

Netlify UI → your site → **Deploys** → click the last good deploy → **Publish deploy**.
This is instant and does not need a rebuild. To resume auto-publishing afterwards, use
**Deploys → Start auto publishing** (Option A), or fix forward with a new commit on `main`.

## Site record (fill in after first deploy)

| Field | Value |
| --- | --- |
| Site name | |
| Production URL | |
| Production branch | `main` |
| Owner / access | |
