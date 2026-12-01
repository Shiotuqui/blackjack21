---
name: netlify-functions
description: "Add Netlify Functions only when a server piece is truly needed, with an ADR. Used by Nova (netlify-deployer) with Atlas."
---

# Netlify Functions (only if needed)

Default: **none** — the Deck of Cards API allows CORS, so the browser calls it directly.

Valid reasons (need an ADR from Atlas):
- A caching proxy if the API rate-limits us.
- Saving shared results/leaderboards (would also need Netlify Blobs).

Pattern: `netlify/functions/<name>.mts`
```ts
export default async (req: Request) => new Response(JSON.stringify({ ok: true }), {
  headers: { 'content-type': 'application/json' } });
export const config = { path: '/api/<name>' };
```
Local: `npx netlify-cli dev`. Keep secrets in Netlify env vars only.
