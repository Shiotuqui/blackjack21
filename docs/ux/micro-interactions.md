# Micro-interactions — first draft (Juno)
Format: Trigger · Rules · Feedback · Loops/modes · RM = reduced-motion variant. Tokens in `motion.md`.
Global: transform/opacity only; no animation blocks input > 400ms; one celebration at a time.

### MI-01 Bet chip select
- Trigger: tap chip / keys 1–4.
- Rules: adds value to bet; disabled if bet would exceed bankroll; Clear resets; only in Betting phase.
- Feedback: chip scale 0.94 on press (100ms); clone slides to bet spot 240ms ease.out; bet number ticks (MI-04 style).
- Loops: rapid taps queue, each 60ms apart. RM: no slide, bet number fades 100ms.

### MI-02 Deal button press
- Trigger: tap Deal / Enter.
- Rules: enabled only when bet > 0 and shoe ready; double-tap ignored for 400ms.
- Feedback: press translateY 2px + shadow shrink 100ms; release spring back; chip row swaps to action row 180ms crossfade.
- RM: color/opacity change only.

### MI-03 Card deal + flip
- Trigger: Deal (system order P-D-P-D), Hit/Double/Split (user), dealer draw.
- Rules: card slides from shoe (top right) to slot; hole card face-down until dealer turn.
- Feedback: 240ms ease.out slide + 180ms Y-flip; 90ms stagger between initial cards (full deal ≈ 690ms, input accepted after 3rd card lands).
- Dealer draws: 350ms pause between cards so the player can follow.
- RM: 120ms fade-in in place, no flip. Fast-deal later.

### MI-04 Hand total tick
- Trigger: card flip completes.
- Rules: total updates only after flip; soft totals show "7 / 17".
- Feedback: old value slides up/out, new in, 180ms; brief scale 1.08.
- RM: instant swap.

### MI-05 Bust
- Trigger: player or dealer total > 21.
- Rules: fires once per hand; hand cards dim to 60%.
- Feedback: 3× horizontal shake ±2px over 240ms + red tint on total, "BUST" label with ✕ icon.
- RM: no shake; tint + label fade 120ms.

### MI-06 Blackjack
- Trigger: natural 21 on first two cards (after dealer peek).
- Rules: suppresses MI-07 celebration for that hand (one celebration at a time).
- Feedback: gold glow ring on cards 400ms in, holds 800ms, fades; 6–8 sparkle particles once; "BLACKJACK +1.5×".
- RM: static gold border + label, no particles.

### MI-07 Result reveal
- Trigger: settlement after dealer turn.
- Rules: one chip per hand, left to right; WIN ✓ green, LOSE ✕ red, PUSH = grey (icon + text always).
- Feedback: chip scales 0.9→1 + fade 240ms ease.out, 120ms stagger between split hands; aria-live announce.
- Loops: "Next hand ⏎" appears after 400ms. RM: fade 120ms.

### MI-08 Hint appear / correct / deviate
- Trigger: player turn starts (Always) · tap 💡 / `?` (On demand) · player action.
- Rules: hint never covers cards or buttons; recommended button gets a subtle 1px outline (Always mode only).
- Feedback appear: panel fades + rises 8px, 180ms. Correct: small ✓ in panel 180ms, accuracy ticks. Deviation: amber badge "Basic strategy: Stand · why?" fades in 180ms, stays until next action.
- Loops: streak 5/10/25 → one pill "10 in a row" 1.2s, no confetti. RM: fades only.

### MI-09 Running count pulse
- Trigger: any card revealed while Count panel is open.
- Rules: RC changes by +1/0/−1 per Hi-Lo; TC = RC ÷ decks left, 1 decimal.
- Feedback: value tick 180ms; pulse scale 1.06 tinted (+ green / − rose), 0 = no pulse.
- Loops: when hidden, no indicator at all (practice). RM: number swap only.

### MI-10 Shoe meter
- Trigger: each card dealt.
- Rules: bar = decks remaining / 6; cut card marker at 75% penetration.
- Feedback: width eases 240ms (transform scaleX); label "3.2 decks".
- RM: instant.

### MI-11 Reshuffle
- Trigger: cut card reached; applied at end of round.
- Rules: blocks only between rounds; resets RC to 0; also shown when going offline-shoe.
- Feedback: toast "Reshuffling 6 decks · count reset" + shoe icon riffle 400ms; meter refills 400ms.
- RM: toast fade only.

### MI-12 Bankroll count-up
- Trigger: settlement.
- Rules: animates from old to new value; delta chip "+20"/"−10" floats beside it.
- Feedback: count-up 600ms ease.out (non-blocking, input already enabled); delta fades out after 1s.
- RM: instant value, delta chip static 1s.
