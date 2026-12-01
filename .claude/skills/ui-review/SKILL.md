---
name: ui-review
description: "Pixel-review a build against tokens, screens and component specs, including all interactive states. Used by Iris (ui-designer)."
---

# UI review

Input: preview URL or local build; `docs/ui/`.
Output: `docs/ui/reviews/<YYYY-MM-DD>.md`

Check: tokens used (no stray hex values) · glass levels per hierarchy · spacing on the 8pt grid ·
typography sizes/weights, tabular numbers · states (hover, focus-visible, active, disabled, loading,
error) · phone/tablet/desktop layouts · contrast over glass · fallbacks (no blur, reduced transparency)
· component restyles match `components.md`.
Issues: ID · screen · screenshot/description · expected · severity · owner.
