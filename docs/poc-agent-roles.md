# Blackjack POC — Agent Roles & Skills

> Status: **built** — 11 agents in `.claude/agents/`, 76 skills in `.claude/skills/`, knowledge
> folders in `agents/<agent-id>/knowledge/`. Starting Claude Code in this repo runs Ace (orchestrator).
> See [`agents-guide.md`](./agents-guide.md) for how to talk to them.
> Last updated 2026-12-01 (v2: added UI Designer and UX Designer; moved the stack to React +
> Tailwind so the UI libraries the designers will use fit in).

Team design for a **simple proof of concept**: a browser blackjack game, built on the
[Deck of Cards API](./deck-of-cards-api.md), where the player practices blackjack techniques
(basic-strategy hints, Hi-Lo count) and runs a small simulation comparing techniques.

**Constraints**
- **Hosting: Netlify only.** Static site, plus Netlify Functions only if a server piece is needed.
- **Look & feel:** Apple-style **glassmorphism** (frosted translucent panels, blur, soft light),
  with polished **micro-interactions**.
- **UI sources:** [21st.dev](https://21st.dev/) and [React Bits](https://reactbits.dev/).
- **Stack (follows from the UI sources):** React + TypeScript + Vite + Tailwind CSS, built to
  static files and deployed on Netlify. Both libraries are React/Tailwind and install through the
  shadcn CLI, so plain HTML/JS would make them unusable.

The user talks to **one agent, the Orchestrator**, which delegates to the others.

```
                                  You
                                   │
                           ┌───────▼────────┐
                           │  Orchestrator  │◄──────── Meta Agent (builds/tunes agents & skills)
                           └───────┬────────┘
     ┌─────────┬──────────┬────────┼─────────┬───────────┬──────────┬──────────┐
     ▼         ▼          ▼        ▼         ▼           ▼          ▼          ▼
  Product  Blackjack  UX Designer  UI     Architect   Game      QA / Test   Netlify
   Owner    Expert   (journey &  Designer             Developer             Deploy
                      micro-int.) (glass)                                   Expert
```

## Roster

| # | Agent (name) | One-line job | POC? |
| --- | --- | --- | --- |
| 1 | Orchestrator (Ace) | Your single point of contact; plans and delegates | ✅ |
| 2 | Meta Agent (Joker) | Builds and tunes the other agents and skills | ✅ |
| 3 | Product Owner (Paige) | Business scope, acceptance criteria, success metrics | ✅ |
| 4 | Blackjack Expert (Sal) | Rules, strategy, counting, reference numbers | ✅ |
| 5 | **UX Designer** (Juno) | Customer journey, experience, micro-interactions | ✅ new |
| 6 | **UI Designer** (Iris) | Glassmorphic visual design and component system | ✅ new |
| 7 | Architect (Atlas) | Simple, Netlify-friendly React structure | ✅ |
| 8 | Game Developer (Kai) | Builds the engine, API client, UI and simulator | ✅ |
| 9 | QA / Test Engineer (Quinn) | Proves rules, hints, UI behavior and accessibility | ✅ |
| 10 | Netlify Deployment Expert (Nova) | Gets it live on Netlify and keeps it there | ✅ |
| 11 | Data / Simulation Analyst (Sigma) | Compares techniques with statistics | later |

---

## 1. Orchestrator (entry point)

**Job:** the only agent you talk to. Turns a request into a plan, sends each piece to the right
specialist in the right order, merges results, keeps a status board, and asks you only for real
decisions.

Skills:
- `plan-and-delegate`: break a request into tasks, pick the agent per task, set hand-off order
  (see [POC flow](#suggested-poc-flow)). Run independent work in parallel; for example, UX and
  the Blackjack Expert can work at the same time.
- `handoff-brief`: write a self-contained brief for a sub-agent (goal, inputs, files, done criteria).
- `design-dev-handoff`: make sure UX/UI specs (flows, tokens, motion specs) reach the Developer
  and that the Developer's result goes back to UX/UI for a design review.
- `status-tracking`: keep a task list and changelog in the repo (`docs/status.md`).
- `integrate-and-verify`: check that outputs fit together before reporting back; route failures back.
- `escalate-decisions`: recognize when a choice belongs to you (rules, scope, spend, paid tools).

## 2. Meta Agent

**Job:** builds the team itself. Writes and improves the other agents' definitions and skills,
reviews where agents fail or overlap, and keeps the roster small.

Skills:
- `agent-authoring`: write agent definitions (role, scope, tools, model, effort) in `.claude/agents/`.
- `skill-authoring`: write `SKILL.md` files with clear triggers, steps and examples.
- `mcp-tooling-setup`: decide which agents get which tools or MCP servers (e.g. 21st.dev's MCP
  for the UI Designer, Playwright for QA, Netlify CLI for the Deploy Expert).
- `prompt-review`: audit agent outputs, find gaps and overlaps, tighten prompts.
- `team-retrospective`: after each milestone, propose merging, splitting or retiring agents.

## 3. Product Owner (business level)

**Job:** decides *what* the POC is and when it's done. Protects scope.

Skills:
- `mvp-scoping`: define the smallest useful POC and a "not now" list.
- `user-stories`: write stories with acceptance criteria
  (e.g. "As a player I see the basic-strategy recommendation before I act").
- `success-metrics`: define what proves the concept. For example:
  - the game plays a full shoe;
  - hints match the strategy table 100%;
  - the simulation runs 100k hands in under N seconds;
  - the deployed URL works;
  - Lighthouse performance and accessibility scores reach an agreed target.
- `prioritization`: order the backlog by value vs effort, together with UX.
- `responsible-gambling-framing`: position it as a practice and education tool, with no real money
  and a clear disclaimer.
- `tooling-budget`: approve or decline paid tiers (21st.dev's free tier allows only 2
  copies/installs per day; its paid plan starts around $6/month).

## 4. Blackjack Expert (rules + techniques)

**Job:** source of truth for the game and for the techniques being tested. Supplies tables, rules
and expected numbers, and reviews the engine for correctness. Can be split into a Rules Expert and
a Strategy Expert later.

Skills:
- `house-rules`: define the rule set:
  - 6 decks, with ~75% penetration;
  - dealer stands or hits on soft 17 (S17/H17);
  - blackjack pays 3:2;
  - double rules and double after split (DAS);
  - splits, resplits and split aces;
  - surrender and insurance.
- `dealer-and-payout-logic`: exact dealer play, soft/hard totals, push/bust/blackjack resolution.
- `basic-strategy-tables`: hard / soft / pair tables matched to the chosen house rules.
- `card-counting`: Hi-Lo running count, true count, bet spreads; Illustrious 18 deviations (later).
- `expected-values`: reference numbers for validation. For typical 6-deck S17 DAS rules:
  - house edge with basic strategy ≈ 0.5%;
  - blackjack frequency ≈ 4.8%;
  - dealer bust rate ≈ 28%.
- `edge-case-catalog`: test scenarios such as split aces, A+10 after a split, multiple splits,
  soft 17, dealer blackjack with insurance, and a reshuffle mid-shoe.
- `teaching-content`: plain-language explanations of each technique, which UX uses for onboarding,
  tooltips and "why this move?" hints.

## 5. UX Designer — customer journey & micro-interactions (new)

**Job:** owns how it *feels* to use the app: the end-to-end journey from first visit to "I learned
something", the learning loop, and the micro-interactions that make each action clear and
satisfying. Works before UI (flows) and after the Developer (experience review).

Skills:
- `customer-journey-mapping`: map the journey as first visit → onboarding (pick a technique) →
  play → feedback ("you deviated from basic strategy") → review stats → run a simulation → come back.
  For each stage, record goals, emotions, pain points and opportunities.
- `user-personas`: e.g. the curious beginner, the aspiring card counter, and the strategy tinkerer
  who wants simulations.
- `user-flows-and-wireframes`: low-fidelity flows for the table, the action bar, the hint panel,
  the count panel, the simulation screen and the results screen.
- `learning-loop-design`: how hints, mistakes and streaks teach without nagging. Covers when hints
  show (always / on demand / after the move), how mistakes are surfaced, and progress feedback.
- `micro-interaction-design`: specify each interaction with its trigger → rules → feedback → loops
  (Saffer's model). Examples:
  - a card dealt from the shoe with a flip;
  - chips sliding onto the bet;
  - a button press with depth;
  - a count change that pulses the count;
  - a win, loss or push reveal;
  - shoe penetration filling a meter;
  - a reshuffle animation;
  - a hint that confirms or corrects the move.
- `motion-guidelines`: timing and easing rules (most feedback in 150–300 ms, dealing in a steady
  rhythm, nothing that blocks play) and an honored `prefers-reduced-motion` setting.
- `component-sourcing-reactbits-21st`: choose interaction patterns from React Bits (text
  animations, animated counters, micro interactions, backgrounds) and 21st.dev (buttons, dialogs,
  tooltips, onboarding blocks), and hand the picks to the UI Designer.
- `usability-heuristics`: Nielsen heuristics review, clear game state at every moment, undo-safe
  actions, readable on a phone held one-handed.
- `accessibility-ux`: keyboard play (H = hit, S = stand, D = double, P = split), screen-reader
  announcements for dealt cards and results, and color never as the only signal.
- `ux-review`: review each build against the journey map and the micro-interaction specs; file
  concrete issues.

## 6. UI Designer — glassmorphism (new)

**Job:** owns how it *looks*: an Apple-style glassmorphic visual language (frosted translucent
panels, depth, soft light, vibrant background) turned into a small, reusable component system the
Developer can build from.

Skills:
- `glassmorphism-design`: the glass recipe:
  - a translucent fill (`bg-white/10`–`/20`);
  - `backdrop-filter: blur()` with saturation;
  - a 1px light border and an inner highlight;
  - soft layered shadows;
  - a rich background behind the glass (gradient or animated, e.g. a React Bits background), so the
    blur has something to show.
- `apple-hig-visual-style`: Apple Human Interface Guidelines sensibilities (layered materials,
  vibrancy, SF-style typography, generous rounded corners, restraint), adapted to the web.
- `design-tokens`: colors, glass levels (thin/regular/thick), blur, radius, spacing, shadows,
  typography and motion durations, as Tailwind theme tokens and CSS variables. Includes light and
  dark variants.
- `card-table-visual-design`: the felt/table surface, card faces (Deck of Cards API images or
  custom), chips, the dealer and player areas, and the count/hint HUD as glass panels.
- `component-library-curation`: pick, adapt and restyle components from 21st.dev (shadcn
  registry) and React Bits (e.g. animated backgrounds, tilt and spotlight cards, count-up numbers,
  text effects). Install them with the shadcn / `21st` / jsrepo CLIs. Tracks licenses:
  - React Bits is MIT + Commons Clause: usable in the app, but the components may not be resold;
  - 21st.dev components follow each author's license.
- `21st-dev-mcp`: use 21st.dev's MCP or CLI from the agent to search for and pull components.
  Mind the free-tier limit of 2 copies per day.
- `glass-accessibility`: keep text contrast WCAG AA on top of blur (darker scrims behind text,
  never text directly over a busy background), and provide a fallback when `backdrop-filter`
  isn't supported or reduced transparency is preferred.
- `glass-performance`: limit the number and size of blurred layers, avoid animating blur, and
  test on mobile GPUs.
- `responsive-layout`: phone-first table layout that scales to desktop.
- `ui-review`: pixel review of builds against the design (spacing, tokens, states: hover, focus,
  active, disabled).

## 7. Architect

**Job:** picks the structure so the POC stays simple, fast and Netlify-friendly.

Skills:
- `static-react-architecture`: React + TypeScript + Vite + Tailwind CSS, built to static files and
  deployed on Netlify. No backend unless needed.
- `shoe-abstraction`: one `Shoe` interface (`draw(n)`, `remaining`, `shuffle()`), with two
  implementations:
  - `ApiShoe`, backed by the Deck of Cards API, for interactive play;
  - `LocalShoe`, backed by a seeded RNG, for simulations.
- `module-design`: keep the game engine pure TypeScript with no React and no DOM. Keep UI
  components and strategy plug-ins separate, so the engine is testable and strategies are swappable.
- `state-management`: a reducer or state machine (e.g. `useReducer`, or XState if needed) for a
  round's phases, so UX's micro-interactions can hook into each state transition.
- `animation-architecture`: one motion approach (Framer Motion / Motion, plus whatever React Bits
  components need); motion tokens shared with UI; reduced-motion handled centrally.
- `api-integration-design`: caching, batching draws, creating a new shoe on a 404, checking
  `success`, and keeping hands client-side (the API's piles break with multi-deck shoes).
- `dependency-hygiene`: copy-in components (shadcn/21st/React Bits) live in `src/components/ui/`
  with their source and license noted; keep the bundle small.
- `adr-writing`: record decisions in `docs/adr/` as short Architecture Decision Records.

## 8. Game Developer (frontend + engine)

**Job:** builds it, from the Architect's structure and the UX/UI specs.

Skills:
- `typescript-game-engine`: a state machine for a round (bet → deal → player actions → dealer →
  settle), as pure, tested functions.
- `deck-of-cards-api-client`: the fetch wrapper, card-code parsing and value mapping (`0` = ten).
- `react-tailwind-implementation`: build screens from UI tokens and components; integrate
  21st.dev and React Bits components via the shadcn CLI.
- `micro-interaction-implementation`: implement UX's motion specs with Motion/Framer Motion and CSS
  transitions (card deal/flip, chip moves, count pulse, result reveal), honoring
  `prefers-reduced-motion`.
- `blackjack-ui`: the table, card images, action buttons (hit/stand/double/split), hint panel,
  running/true count panel and bankroll.
- `simulation-runner`: run N hands with `LocalShoe` plus a strategy plug-in inside a Web Worker,
  so the page stays responsive. Show win rate, EV per hand and the bankroll curve.
- `accessible-implementation`: keyboard controls, ARIA live regions, focus management.

## 9. QA / Test Engineer

**Job:** proves the engine, the hints and the experience are right.

Skills:
- `unit-testing`: Vitest tests for hand totals, soft aces, dealer play and payouts.
- `strategy-table-verification`: every cell of the strategy table is asserted against the
  expert's reference.
- `simulation-sanity-checks`: long runs land near the expert's expected values (house edge,
  blackjack frequency, dealer bust rate).
- `api-failure-testing`: a mocked API returning a 404 deck, `success:false`, slow responses and
  being offline.
- `e2e-smoke-test`: Playwright loads the page, plays one hand and runs one simulation.
- `visual-regression`: Playwright screenshots of key screens (light/dark, phone/desktop) to catch
  glass/UI regressions.
- `accessibility-testing`: axe checks, keyboard-only play, contrast over glass, and reduced-motion
  mode.
- `performance-testing`: Lighthouse on the deployed URL, plus frame-rate checks while animations
  and blur are active on a mid-range phone profile.

## 10. Netlify Deployment Expert

**Job:** gets it live on Netlify and keeps it there. Netlify only, with no other hosting or backend.

Skills:
- `netlify-site-setup`: connect the GitHub repo, set the build command (`npm run build`) and the
  publish directory (`dist`).
- `netlify-toml`: a `netlify.toml` containing:
  - build settings;
  - an SPA redirect (`/* → /index.html 200`);
  - headers: long cache for hashed assets and card images, and a Content-Security-Policy that
    allows `deckofcardsapi.com` (API and images) and any font sources.
- `deploy-previews`: a preview URL per branch or PR, so UX/UI can review before merge; production
  deploys from `main`.
- `netlify-functions`: only if needed (e.g. a cache/proxy in front of the Deck of Cards API, or
  saving results); otherwise stay static.
- `netlify-cli`: `netlify deploy` / `netlify deploy --prod`, env vars, logs, rollback.
- `post-deploy-check`: run QA's smoke and Lighthouse checks against the live URL.

## 11. Data / Simulation Analyst (optional, later)

**Job:** answers "which technique is better?" with numbers.

Skills:
- `experiment-design`: same seed and same shoes for every strategy, and enough hands for
  significance.
- `results-statistics`: EV, standard deviation, confidence intervals, risk of ruin.
- `results-visualization`: bankroll curves and comparison charts, styled by the UI Designer.

---

## Suggested POC flow

1. **Product Owner** → scope, acceptance criteria, success metrics.
2. In parallel:
   - **Blackjack Expert** → house rules, strategy tables, expected values, teaching copy.
   - **UX Designer** → journey map, personas, flows/wireframes, micro-interaction specs.
3. **UI Designer** → glass design tokens, screen designs, curated 21st.dev / React Bits components.
4. **Architect** → React/Vite structure, Shoe interface, state machine, ADRs.
5. **Game Developer** → engine → API client → UI → micro-interactions → simulation.
6. **QA** → logic, visual, accessibility and performance checks; **UX + UI** → design review.
7. **Netlify Deploy Expert** → deploy preview → production URL → post-deploy checks.
8. **Meta Agent** → retrospective; tune agents and skills for the next iteration.

The Orchestrator drives steps 1–8 and reports back to you.

## Keeping it simple

For a first POC, these merges work if you want fewer agents:
- Product Owner + Blackjack Expert → a "Blackjack Product Expert".
- UX + UI → a "Product Designer". This is not recommended here, because the glass look and the
  micro-interactions are core to this POC.
- Architect + Game Developer → a "Builder".

QA always stays separate, since it checks the Builder's work.
