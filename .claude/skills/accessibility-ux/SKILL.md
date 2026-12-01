---
name: accessibility-ux
description: "Design accessibility into the blackjack experience: keyboard play, screen readers, color independence. Used by Juno (ux-designer)."
---

# Accessibility (UX)

Output: section in `docs/ux/flows.md` + checks in reviews.

- **Keyboard**: H hit · S stand · D double · P split · B bet focus · Enter deal · ? hint · C count toggle.
  Visible focus ring on glass (2px high-contrast outline).
- **Screen readers**: aria-live="polite" announcements: "You drew King of Spades. Total 18."
  "Dealer shows 7." "You win 20." Cards have alt text from the API's value/suit.
- **Color independence**: win/lose/push use icon + text, not only color; suits use symbols ♠♥♦♣.
- **Motion**: reduced-motion mode (see motion-guidelines).
- **Touch**: targets ≥ 44×44 px; actions in the thumb zone on phones.
- **Contrast**: text on glass ≥ 4.5:1 (Iris validates).
