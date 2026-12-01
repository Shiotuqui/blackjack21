---
name: design-tokens
description: "Define the design tokens (color, glass, blur, radius, spacing, type, shadow, motion) as JSON, Tailwind theme and CSS variables. Used by Iris (ui-designer); consumed by Kai."
---

# Design tokens

Output: `docs/ui/tokens.json` + `docs/ui/tokens.md`; later `tailwind` theme + `src/styles/tokens.css`.

```json
{
  "color": {
    "felt": { "900": "#06281f", "700": "#0b3d2e", "500": "#13614a" },
    "accent": "#f5c451",
    "win": "#34d399", "lose": "#f87171", "push": "#cbd5e1",
    "text": { "primary": "#ffffff", "secondary": "rgba(255,255,255,0.72)" }
  },
  "glass": {
    "thin":    { "bg": "rgba(255,255,255,0.08)", "blur": "12px", "border": "rgba(255,255,255,0.16)" },
    "regular": { "bg": "rgba(255,255,255,0.12)", "blur": "24px", "border": "rgba(255,255,255,0.22)" },
    "thick":   { "bg": "rgba(255,255,255,0.20)", "blur": "40px", "border": "rgba(255,255,255,0.30)" }
  },
  "radius": { "sm": "8px", "md": "12px", "lg": "20px", "xl": "28px" },
  "space": [0, 4, 8, 12, 16, 24, 32, 48, 64],
  "font": { "size": { "xs": 13, "sm": 15, "md": 17, "lg": 22, "xl": 28, "2xl": 34 } },
  "shadow": { "glass": "inset 0 1px 0 rgba(255,255,255,.35), 0 8px 32px rgba(0,0,0,.25)" },
  "motion": { "instant": "100ms", "fast": "180ms", "base": "240ms", "slow": "400ms" }
}
```
Include a light theme variant only if Paige puts it in scope. Motion values come from Juno.
