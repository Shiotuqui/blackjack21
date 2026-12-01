# Folder structure — first draft
Owner: Atlas · 2026-12-01. Exact files Kai creates. One responsibility per file; tests mirror `src/`.

```
src/
  main.tsx                 # createRoot, <MotionConfig reducedMotion="user">, imports styles/index.css
  App.tsx                  # useState<'table'|'simulate'> tabs, Disclaimer footer, FirstRunNotice
  engine/                  # PURE TS — no React/DOM/fetch
    cards.ts               # Rank, Suit, Card, cardFromCode, rankValue, shoeCodes
    hand.ts                # Hand, HandValue, handValue, isBlackjack, isBust, pairRank
    rules.ts               # HouseRules, parseHouseRules, DEFAULT_RULES (from data/house-rules.json)
    actions.ts             # Action, allowedActions, canDeal
    dealer.ts              # dealerShouldHit
    settle.ts              # settleHand, settleInsurance
    round.ts               # Phase, RoundState, GameEvent, UiEvent, initialRound, reduce
    index.ts               # barrel re-export
  shoe/
    types.ts               # Shoe, SyncShoe, ShoeError
    rng.ts                 # mulberry32(seed), shuffleInPlace(arr, rng) (Fisher–Yates)
    localShoe.ts           # LocalShoe (seeded or stacked), drawSync
    apiShoe.ts             # ApiShoe (Deck of Cards API, retry, 404 → recreate)
  strategy/
    types.ts               # Strategy, DecisionContext, BetContext, StrategyCode, Recommendation
    basic.ts               # lookupCode, resolveCode, recommend, basicStrategy
    hiLo.ts                # hiLoStrategy (basic play + TC bet spread + insurance at TC ≥ 3)
    neverBust.ts           # neverBustStrategy
    count.ts               # hiLoTag, CountState, applyEvents, trueCount, decksRemaining
    hints.ts               # whyHint(rec) from data/why-hints.json
    index.ts               # STRATEGIES: Record<StrategyId, Strategy>
  sim/
    simulate.ts            # runSimulation(config, onProgress?) — sync, uses LocalShoe.drawSync
    sim.worker.ts          # onmessage(SimRequest) → posts SimMessage (progress/result)
  ui/
    table/
      TableScreen.tsx      # layout of the table tab
      useTable.ts          # useReducer(reduce) + async controller (shoe, busy, offline, count)
      DealerArea.tsx  PlayerHands.tsx  PlayingCard.tsx   # cards: motion deal/flip
      ActionBar.tsx        # hit/stand/double/split from allowedActions
      BetControls.tsx      # chips, bet 10–500, Deal, reset bankroll
      InsurancePrompt.tsx  HintPanel.tsx  CountPanel.tsx  BankrollBar.tsx  OfflineNotice.tsx
    sim/
      SimScreen.tsx  SimForm.tsx  ResultsTable.tsx
      BankrollChart.tsx    # hand-made SVG polyline, one series per strategy
      useSimulation.ts     # owns the Worker: new Worker(new URL('../../sim/sim.worker.ts', import.meta.url), {type:'module'})
    shared/
      GlassPanel.tsx  Tabs.tsx  Disclaimer.tsx  FirstRunNotice.tsx
      cardImage.ts         # card.image ?? URL from code (AD → aceDiamonds quirk), BACK_URL
      useReducedMotionPref.ts
  components/ui/           # copied-in 21st.dev / React Bits; header: // Source: <url> · License: <l> · Modified: <y/n>
  lib/
    storage.ts             # typed localStorage get/set with defaults
  styles/
    index.css              # @import "tailwindcss"; @theme { tokens from docs/ui/tokens.json }; glass utilities
    motion.ts              # durations/easings from docs/ui/tokens.json, scaled by fastDeal
  data/                    # COPIES of docs/blackjack/*.json (Sal owns the originals)
    house-rules.json  basic-strategy.json  deviations.json  why-hints.json
tests/
  engine/*.test.ts  shoe/*.test.ts  strategy/*.test.ts  sim/*.test.ts
  boundaries.test.ts       # fails if engine|shoe|strategy|sim import react, motion, or ui/
e2e/                       # Playwright (Quinn)
index.html  vite.config.ts  tsconfig.json  netlify.toml  package.json
```
Notes: `tsconfig` has `strict`, `resolveJsonModule`, `noUncheckedIndexedAccess`. `deviations.json` is copied
but not wired in the first draft (index plays are "not now"). If `docs/blackjack/*.json` change, re-copy;
`tests/strategy/data.test.ts` checks `src/data` equals `docs/blackjack` byte-for-byte.
