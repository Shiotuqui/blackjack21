# Flows & wireframes — first draft (Juno)

Phone-first (360×740), one-handed: actions sit in the bottom thumb zone. Desktop ≥ 1024px.

## Navigation
- Two tabs: **Play** | **Simulate**. Bottom tab bar on phone, top segmented control on desktop.
- **ⓘ** (top right) opens the About/rules sheet (bottom sheet on phone, side sheet on desktop):
  rules used (6 decks, S17, DAS, 3:2, insurance 2:1), keyboard keys, "Practice only — play money, no real money."
- Leaving Play mid-round keeps the round as it is (state persists); no confirm needed.
- Practice-only disclaimer is also a one-line footer on Play and Simulate.

## Screen states
| Screen | State | What the player sees |
|---|---|---|
| Table | Loading shoe | Card slots shimmer; "Shuffling 6 decks…"; Deal disabled |
| Table | API error | Toast: "Card service unreachable — playing with an offline shoe." Small "Offline shoe" badge. Play continues with local RNG shoe; "Retry online" in the badge |
| Table | Betting | Chips enabled, Deal enabled when bet > 0; Clear bet available |
| Table | Insurance | Inline bar (not modal): "Dealer shows A — Insurance?" [No] [Yes ½ bet]. Hint says "Basic strategy: never take insurance" |
| Table | Player turn | H/S/D/P shown; impossible actions disabled with reason on long-press/hover ("Split needs a pair") |
| Table | Dealer turn | Actions disabled; hole card flips; dealer draws |
| Table | Result | Result chip per hand (WIN +20 / LOSE −10 / PUSH / BLACKJACK +15), "Next hand" (Enter) |
| Table | Broke | Bankroll < min bet: "Out of play chips." [Reset to 1,000] |
| Simulate | Setup | Hands: 1k / 10k / 100k segmented; [Run] |
| Simulate | Running | Progress bar + hands counter; [Cancel]; inputs disabled |
| Simulate | Results | One row per strategy (see wireframe); [Run again] |
| Simulate | Error | "Simulation stopped — try fewer hands." [Retry] |

## Round flow
```mermaid
flowchart TD
  A[Betting: tap chips] -->|Deal / Enter| B[Deal P-D-P-D, hole card down]
  B --> C{Dealer shows Ace?}
  C -->|yes| D[Insurance bar] --> E{Dealer blackjack?}
  C -->|no, shows 10| E
  C -->|no| F
  E -->|yes| R[Reveal + settle]
  E -->|no| F{Player blackjack?}
  F -->|yes| R
  F -->|no| G[Player turn: hint per mode]
  G -->|H| H[Draw] --> I{Bust?} -->|yes| N[Next hand or dealer]
  I -->|no| G
  G -->|D| J[One card, double bet] --> N
  G -->|P pair| K[Split into 2 hands, play left then right] --> G
  G -->|S| N
  N --> L[Dealer: flip hole, draw to 17]
  L --> R --> M[Update bankroll, accuracy, count] --> S{Cut card reached?}
  S -->|yes| T[Reshuffle MI-11] --> A
  S -->|no| A
```

## Table — phone
```
┌────────────────────────────────┐
│ Blackjack21            ⓘ  [C] │  C = count toggle
│ ┌ Count (hidden by default) ─┐ │
│ │ RC +3 · TC +1.5 · ▓▓▓░░ 3.2d│ │  decks-left meter
│ └────────────────────────────┘ │
│ DEALER            [🂠][K♠]  10 │
│                                │
│ YOU               [8♥][3♣]  11 │
│   split: ▸hand 1 · hand 2      │  active hand highlighted
│ ┌ 💡 Double — 11 beats a 10 ─┐ │  hint panel (mode chip ▾)
│ │    most of the time.  why? │ │
│ └────────────────────────────┘ │
│ Accuracy 92% · streak 6        │
│ [ Hit H ][Stand S][Dbl D][Sp P]│  thumb zone
│ (5)(25)(100)(500)  Bet 25 [Deal]│  shown only while betting
│ Bankroll 1,000                 │
│ [ Play ]        [ Simulate ]   │
└────────────────────────────────┘
```
Action row and chip row occupy the same slot (swap per phase) so the thumb never travels.

## Table — desktop
```
┌──────────────────────────────────────────────────────────────┐
│ Blackjack21     [Play | Simulate]             Bankroll 1,000 ⓘ│
├───────────────────────────────────────────┬──────────────────┤
│        DEALER  [🂠][K♠]   10               │ 💡 Hint  [Always▾]│
│                                           │ Double — 11 vs 10 │
│        YOU     [8♥][3♣]   11               │ why? …            │
│                                           ├──────────────────┤
│ [Hit H] [Stand S] [Double D] [Split P]    │ Count   [C] on/off│
│ (5)(25)(100)(500)   Bet 25   [Deal ⏎]     │ RC +3  TC +1.5    │
│                                           │ Decks ▓▓▓░░ 3.2   │
│                                           ├──────────────────┤
│                                           │ Accuracy 92% (24) │
├───────────────────────────────────────────┴──────────────────┤
│ Practice only · play money · keys: H S D P ⏎ ? C              │
└──────────────────────────────────────────────────────────────┘
```

## Hint panel rules
- Modes: **Always** (default for first session) · **On demand** (tap 💡 / `?`) · **Off**. Mode chip in panel header.
- Content: action + one-line why (from Sal's why-hints). "why?" expands 1–2 more lines inline.
- Deviation: after acting against basic strategy, non-blocking badge in the panel:
  "Basic strategy: Stand — 16 vs 6, dealer busts often." Never a modal; it fades when next action starts.
- Accuracy % = correct decisions / decisions this session (counts in all modes, including Off).

## Simulation screen
```
┌────────────────────────────────┐
│ Simulate                    ⓘ │
│ Hands  [1k][10k][100k]         │
│ Rules  6D · S17 · 3:2 (fixed)  │
│ [          Run ⏎          ]    │
│ ▓▓▓▓▓▓▓▓░░░░ 62% · 6,200 hands │  while running, [Cancel]
│ ─────────────────────────────  │
│ Strategy        Net   /100h  W% │
│ Basic, flat    −42   −0.5u  43 │
│ Hi-Lo 1–8      +118  +1.2u  43 │
│ Never bust     −390  −3.9u  41 │
│ [bar chart: net per strategy]  │
│ "Hi-Lo spread beat flat basic  │
│  by 1.7 units/100 hands."      │
│ Small samples swing — try 100k.│
└────────────────────────────────┘
```
Desktop: setup left column, results + chart right. Same seed for all three strategies per run.

## Accessibility
- Keys: H hit · S stand · D double · P split · Enter deal/next · ? hint · C count. Disabled keys do nothing + aria message.
- Focus ring 2px high-contrast outline on glass; targets ≥ 44×44px.
- aria-live polite: "You drew King of Spades, total 18." "Dealer shows 7." "You win 20." Results use icon + text, not color only.
