---
name: glassmorphism-design
description: "Apply Apple-style glassmorphism (frosted translucent layers, blur, light borders) to the blackjack UI with exact values. Used by Iris (ui-designer)."
---

# Glassmorphism design

## The recipe (Tailwind + CSS)
```css
.glass {
  background: rgb(255 255 255 / 0.12);          /* thin: .08 · regular: .12 · thick: .20 */
  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  border: 1px solid rgb(255 255 255 / 0.22);
  border-radius: 20px;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.35),      /* top highlight */
    0 8px 32px rgb(0 0 0 / 0.25);               /* depth */
}
```
Tailwind equivalent: `bg-white/10 backdrop-blur-xl backdrop-saturate-150 border border-white/20 rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_8px_32px_rgba(0,0,0,.25)]`

## Principles
- **Something behind the glass**: rich gradient/animated background (deep green-teal felt + soft
  color blobs). Plain backgrounds make glass look grey.
- **Hierarchy by thickness**: background < table surface < HUD panels < dialogs (thicker = more blur + opacity).
- **Light comes from above**: top inner highlight, softer bottom.
- **Few layers**: ≤ 3 stacked glass layers on screen.
- Fallback when `backdrop-filter` is unsupported: solid `rgb(20 30 30 / 0.85)`.
