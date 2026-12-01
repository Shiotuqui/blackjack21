# Component picks — first draft (Juno → Iris decides visuals)

Kai may hand-build any of these with Motion + Tailwind to avoid extra deps; picks describe the
behavior to match, not mandatory installs. Check React Bits license (MIT + Commons Clause) — fine for a POC.

| UX need | Candidate | Source | Why it fits | Concerns |
|---|---|---|---|---|
| MI-12 bankroll, MI-09 count, sim totals | Count Up | reactbits.dev (Text Animations) | Exact old→new number tween | Must accept from/to; ensure RM = instant |
| Background behind glass | Aurora / animated gradient | reactbits.dev (Backgrounds) | Gives glass something to blur | WebGL variants heavy on phones → prefer CSS gradient, pause under RM |
| Hint panel, count panel, sim result rows | Spotlight Card | reactbits.dev (Components) | Subtle cursor glow on desktop | Desktop-only effect; no-op on touch |
| MI-06 blackjack sparkle | Click Spark / Star Border | reactbits.dev (Animations) | Small, one-shot sparkle | Keep to one burst; skip under RM |
| MI-07 result label | Blur Text / Split Text | reactbits.dev (Text Animations) | Short punchy reveal | Must be ≤ 240ms; animate opacity, not filter blur, on low-end |
| Toasts (API offline, reshuffle) | Sonner toast | 21st.dev (shadcn) | Accessible, stacked, aria-live | Glass skin by Iris |
| About/rules sheet | Drawer (vaul) / Sheet | 21st.dev (shadcn) | Bottom sheet on phone, swipe to close | Focus trap + Esc |
| Play / Simulate tabs | Segmented control / Tabs | 21st.dev (shadcn Tabs) | Native-feeling switch | Keyboard arrows |
| Hint mode, hands count | Toggle group | 21st.dev (shadcn) | 3 options, one tap | 44px targets |
| Disabled-action reason | Tooltip | 21st.dev (shadcn) | "Split needs a pair" | Long-press on touch |
| Sim progress + results chart | Progress + simple bar chart | 21st.dev / hand-built SVG | 3 bars only — no chart lib needed | Avoid recharts weight for 3 bars |
