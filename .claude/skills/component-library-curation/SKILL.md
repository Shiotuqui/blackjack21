---
name: component-library-curation
description: "Select, install and restyle components from 21st.dev and React Bits into the glass design system, tracking source and license. Used by Iris (ui-designer)."
---

# Component library curation

Output: `docs/ui/components.md`

## For each component
| Component | Used for | Source URL | Variant (TS+Tailwind) | Install command | License | Restyle notes |
|---|---|---|---|---|---|---|

## Install patterns
- shadcn registry (21st.dev / React Bits): `npx shadcn@latest add "<registry-url>"`
- 21st CLI: `npx 21st add <component> <file>.tsx`
- jsrepo (React Bits): `npx jsrepo add <registry>/<component>`
Prefer the **TS + Tailwind** variant. Components land in `src/components/ui/` (Atlas's rule).

## Restyle checklist
Replace hard-coded colors with tokens · apply `.glass` levels · motion durations from tokens ·
add focus-visible styles · test reduced motion · note any heavy dependencies (three.js, ogl, gsap) and ask Atlas before adding.

## Licenses
React Bits: MIT + Commons Clause (use in the app OK; don't resell components).
21st.dev: per-component author license — record it.
