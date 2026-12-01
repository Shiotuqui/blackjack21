---
name: apple-hig-visual-style
description: "Adapt Apple Human Interface Guidelines visual sensibilities (materials, vibrancy, typography, corners, restraint) to the web game. Used by Iris (ui-designer)."
---

# Apple HIG visual style (web adaptation)

Reference: <https://developer.apple.com/design/human-interface-guidelines/> (materials, color, typography).

- **Materials**: translucent layers that blur content behind (ultra-thin → thick); vibrancy keeps
  text legible on top.
- **Typography**: system stack `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif`;
  sizes 13/15/17/22/28/34; semibold for totals; tabular numerals for money and counts (`font-variant-numeric: tabular-nums`).
- **Corners**: continuous-looking large radii (16–28px panels, 12px buttons, 8px cards' inner art).
- **Color**: restrained palette, one accent (e.g. gold/amber for primary action), semantic colors
  for win (green), lose (red), push (neutral).
- **Depth**: soft multi-layer shadows, subtle parallax only on desktop.
- **Restraint**: generous spacing (8pt grid), minimal chrome, content first.
Don't copy Apple trademarks, icons or SF fonts files; evoke the style.
