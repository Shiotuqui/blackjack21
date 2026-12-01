# Screens — first draft (Iris)

Tokens: `docs/ui/tokens.css` (paste into `src/index.css`) and `tokens.json`. Phone = base (360–639px),
desktop = `lg:` (1024px and up). 8pt grid, 16px side gutters, no horizontal scroll at 360px.
Root: `<div class="app-bg" aria-hidden><div class="blob"/></div>` + `<main class="min-h-dvh text-white font-sans">`.
At most 3 glass panels visible at once (header, the table surfaces, the dock); everything else sits on them.

## Contrast rules (measured worst case: gold blob at 30% behind glass, felt-500)
| On | White | Secondary 72% | win/push/gold text | lose text |
|---|---|---|---|---|
| `.glass-thin` | 6.0 | 4.0 (large text only) | 3.1+ (icons only) | 2.2 (do not use) |
| `.glass` | 6.9 | 4.5 | 3.6+ (icons/large only) | 2.5 (do not use) |
| `.glass-thick` | 7.9 | 5.1 | 4.1+ | 2.9 (do not use) |
| Accent button (`accent-ink` on `accent`) | | | 11.1 | |
- Body text goes on `.glass` or `.glass-thick` only; `.glass-thin` carries large labels and cards.
- Semantic colors are never plain text on glass: use the result badges below (opaque pills, all at least 10:1).
- `text-white/56` (tertiary) only for decorative labels and disabled states.

## Header (all screens)
- `sticky top-0 z-20 pt-[env(safe-area-inset-top)]`, inner `.glass-thin mx-4 mt-2 h-14 px-4 flex items-center justify-between`.
- Left: wordmark "Blackjack21" `text-md font-semibold`. Center: segmented tabs `role="tablist"`,
  container `bg-black/20 rounded-full p-1`; tab `h-9 px-4 rounded-full text-sm font-medium text-white/72`;
  active `bg-white/20 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]`. Right: info button (About) `size-11 rounded-full`.
- Desktop: `lg:mx-auto lg:max-w-[1100px] lg:h-16`.

## Play
**Phone (stack, thumb zone at bottom)**
1. Bankroll strip: `flex justify-between px-4 py-2 text-sm tabular`: "Bankroll $1,000" left, "Bet $25" right; count toggle `size-11` icon button.
2. Dealer area: `.glass-thin mx-4 mt-2 rounded-b-[28px] pt-3 pb-4 flex flex-col items-center gap-2`;
   label "Dealer" `text-xs uppercase tracking-wide text-white/72`; cards row; total badge.
3. Table label: "BLACKJACK PAYS 3 TO 2" `text-xs tracking-[0.2em] text-white/56 text-center my-3` (decorative).
4. Player area: `.glass mx-4 p-4 flex flex-col items-center gap-3`; hand(s) + total badge + result badge.
5. Hint panel (collapsible, below player): `.glass-thick mx-4 mt-3 p-3 rounded-[20px] flex gap-3`:
   lightbulb icon `text-accent size-5`, move `text-md font-semibold` ("Double"), why `text-sm text-white/72` (one line, truncate).
6. Count panel (when toggled): bottom sheet over the dock area, `.glass-thick rounded-t-[28px] p-4`: RC and TC `text-xl font-semibold tabular`,
   decks-left meter `h-2 rounded-full bg-white/15` with fill `bg-accent`.
7. Action dock: `fixed inset-x-0 bottom-0 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)]`, inner `.glass-thick p-2 grid grid-cols-4 gap-2`.
   Betting phase: the dock shows the chip row + Deal instead of the 4 actions.
- Leave `pb-40` on `<main>` so content clears the dock.

**Desktop (`lg:`)**: `max-w-[1100px] mx-auto grid grid-cols-[1fr_320px] gap-6 px-6 pt-6`.
Left column: dealer area (`.glass-thin`, rounded bottom arc `rounded-b-[120px]` for a table rim) above player area (`.glass`, `min-h-[260px]`), dock centered below them (`static w-fit mx-auto mt-6`).
Right column `flex flex-col gap-4`: bankroll card (`.glass p-5`, bankroll `text-2xl font-semibold tabular`), hint panel, count panel (inline, not a sheet).

**Cards**: `<img>` from `cards[].images.svg` (AD → `aceDiamonds.svg`), `w-[var(--card-w)] h-[var(--card-h)] rounded-[8px] shadow-card bg-white`,
`alt="Ace of Spades"`. Overlap in a hand: `-ml-[calc(var(--card-w)*0.55)]` after the first (phone), `lg:-ml-[calc(var(--card-w)*0.4)]`.
Hole card: custom glass back `rounded-[8px] border border-white/30 bg-[linear-gradient(135deg,#13614a,#06281f)]` with a 1px inner accent ring `ring-1 ring-inset ring-accent/40`.
Deal: translate from top right + fade, `--duration-deal`, `--ease-standard`; flip uses `rotateY` (transform only).

**Splits**: hands sit side by side in the player area `flex gap-4 overflow-x-auto snap-x` (phone: two hands fit at 64px cards with 0.55 overlap; 3–4 hands scroll).
Active hand: `ring-2 ring-accent rounded-[16px] p-2`; inactive `opacity-60`. Each hand has its own total badge and bet label `text-xs tabular`.

**Total badge**: `inline-flex h-7 min-w-9 px-2 rounded-full bg-black/35 border border-white/20 text-sm font-semibold tabular justify-center items-center`; soft totals read "Soft 17".

**Chips (5 / 25 / 100 / 500)**: `size-12 lg:size-14 rounded-full shadow-chip grid place-items-center text-sm font-bold tabular`,
face color `bg-chip-<v>` with a dashed edge ring `ring-4 ring-inset ring-white/70 [outline:2px_dashed_rgb(255_255_255/0.5)] outline-offset-[-8px]`.
Text: chip-5 uses `text-felt-950`, others `text-white`. Selected: `ring-accent -translate-y-1` + `aria-pressed="true"`. Disabled (bet > bankroll) `opacity-40`.
Row: `flex justify-center gap-3`, then Clear (ghost) and Deal (primary).

**Buttons (dock)**: `h-12 rounded-[12px] text-md font-semibold transition-[transform,background-color] duration-[180ms] active:scale-[0.96]`.
Primary (the hinted move or Deal): `bg-accent text-accent-ink hover:bg-accent-hover`. Secondary: `bg-white/12 border border-white/20 hover:bg-white/20`.
Disabled: `opacity-40 pointer-events-none` + `aria-disabled`. Keyboard hints on desktop: `H S D P` shown as `text-xs text-white/72` under the label.

**Result badges** (opaque, icon + text, never color alone):
`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-sm font-semibold text-white border`, pop-in with `--ease-spring` 240ms.
| Result | Classes | Icon (lucide) | Text |
|---|---|---|---|
| Win | `bg-badge-win border-win/40` | `Check` `text-win` | "Win +$25" |
| Lose / Bust | `bg-badge-lose border-lose/40` | `X` `text-lose` | "Bust -$25" |
| Push | `bg-badge-push border-push/40` | `Equal` `text-push` | "Push" |
| Blackjack | `bg-badge-blackjack border-accent/50` | `Sparkles` `text-accent` | "Blackjack +$37.50" |

## Simulate
**Phone**: `px-4 flex flex-col gap-4 pb-8`.
- Settings card `.glass p-4 rounded-[20px]`: fields as rows `flex justify-between items-center h-12 border-b border-white/10`;
  labels `text-sm`, values in `bg-black/25 rounded-[12px] h-10 px-3 text-sm tabular`. Strategy checkboxes as toggle pills (same as tabs).
  Run button full width primary `h-12`; running state shows a progress bar `h-1 bg-accent` + "Cancel".
- Results: one `.glass p-4` per strategy, header name `text-md font-semibold` + color dot; stats grid `grid grid-cols-2 gap-3`
  (label `text-xs text-white/72`, value `text-lg font-semibold tabular`): EV/hand, win %, final bankroll, max drawdown.
  Positive/negative values: sign plus arrow icon; keep value text white.
- Bankroll chart card `.glass-thick p-4 h-64`: lines per strategy (teal `#14b8a6`, gold `#f5c451`, white `#ffffff`, violet `#a78bfa`), 2px stroke,
  gridlines `rgb(255 255 255 / 0.10)`, axis text 13px white/72, legend with dashes as well as color.
**Desktop**: `lg:grid lg:grid-cols-[360px_1fr] lg:gap-6 max-w-[1100px] mx-auto`; settings sticky left (`lg:sticky lg:top-24`), right column: chart (`h-80`) on top, results in `grid grid-cols-2 gap-4`.

## About sheet
- Phone: bottom sheet `fixed inset-x-0 bottom-0 .glass-thick rounded-t-[28px] p-6 pb-[calc(env(safe-area-inset-bottom)+24px)] max-h-[85dvh] overflow-y-auto`,
  grab handle `w-10 h-1 rounded-full bg-white/40 mx-auto mb-4`. Backdrop `fixed inset-0 bg-black/40` (no blur on the scrim: keeps blur count low).
- Desktop: centered dialog `max-w-[560px] rounded-[28px] p-8`. Title `text-xl font-semibold`, body `text-sm leading-6 text-white/72`,
  a "Play money only, for practice" note in a `bg-black/25 rounded-[12px] p-3` callout. Close `size-11` top right; Esc closes; focus trapped.
- Motion: slide up 400ms `--ease-standard` (phone), fade + scale 0.98 → 1 (desktop); reduced motion: fade only.
