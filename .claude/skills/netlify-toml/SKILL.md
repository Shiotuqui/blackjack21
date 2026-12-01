---
name: netlify-toml
description: "Write and maintain netlify.toml: build, SPA redirect, caching headers and CSP. Used by Nova (netlify-deployer)."
---

# netlify.toml

```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "22"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Content-Security-Policy = "default-src 'self'; img-src 'self' data: https://deckofcardsapi.com; connect-src 'self' https://deckofcardsapi.com; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self' data:; worker-src 'self' blob:"
```
Adjust CSP if fonts or component dependencies need more origins (test in a deploy preview first).
