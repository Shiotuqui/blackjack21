---
name: usability-heuristics
description: "Review screens against Nielsen's heuristics and game-specific clarity rules. Used by Juno (ux-designer)."
---

# Usability heuristics

Check each screen/state:
1. Visibility of status — whose turn, totals, bet, count (if on), cards left.
2. Match the real world — table metaphors, standard blackjack terms with glossary.
3. User control — confirm before leaving mid-round; undo bet before deal.
4. Consistency — action buttons always in the same place; same colors for win/lose/push.
5. Error prevention — disable impossible actions (split non-pairs, double after hit).
6. Recognition over recall — show available actions and key shortcuts.
7. Flexibility — keyboard shortcuts for experienced players; fast-deal toggle.
8. Minimalist design — hide counting UI unless enabled.
9. Error recovery — API failures explained with a retry.
10. Help — "why?" on every hint; rules page.
Log issues: heuristic #, screen, severity (0–4), fix suggestion.
