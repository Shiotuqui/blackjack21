---
name: dependency-hygiene
description: "Keep dependencies small, documented and licensed, including copied-in UI components. Used by Atlas (architect)."
---

# Dependency hygiene

- Every new runtime dependency needs a one-line reason in `docs/architecture/dependencies.md`
  (name, why, size, license). Heavy ones (three.js, gsap, ogl) need an ADR.
- Copied-in components (shadcn/21st.dev/React Bits) live in `src/components/ui/<name>.tsx` with a header comment:
  `// Source: <url> · License: <license> · Modified: <yes/no>`.
- Pin versions via lockfile; `npm audit` before releases.
- Bundle budget: initial JS ≤ 200 KB gzipped (check `vite build` output).
