# Blackjack POC — Agent Roles & Skills

Team design for a **simple proof of concept**: a browser blackjack game, built on the
[Deck of Cards API](./deck-of-cards-api.md), where the player can practice blackjack techniques
(basic strategy hints, Hi-Lo count) and run a small simulation comparing techniques.
**Hosting: Netlify only** (static site, plus Netlify Functions only if a server piece is needed).

The user talks to **one agent — the Orchestrator** — which delegates to the others.

```
                         You
                          │
                  ┌───────▼────────┐
                  │  Orchestrator  │◄──────── Meta Agent (builds/tunes agents & skills)
                  └───────┬────────┘
   ┌──────────┬───────────┼────────────┬──────────────┬─────────────┐
   ▼          ▼           ▼            ▼              ▼             ▼
 Product   Blackjack   Architect   Game Developer   QA / Test   Netlify Deploy
  Owner     Expert                 (UI + engine)                   Expert
```

POC-essential roles: **1–8**. Role 9 is optional / later.

---

## 1. Orchestrator (entry point)

**Job:** the only agent you talk to. Turns a request into a plan, sends each piece to the
right specialist in the right order, merges results, keeps a status board, asks you only for
real decisions.

Skills:
- `plan-and-delegate` — break a request into tasks, pick the agent per task, define hand-off order
  (Product → Blackjack Expert → Architect → Developer → QA → Netlify).
- `handoff-brief` — write a self-contained brief for a sub-agent (goal, inputs, files, done criteria).
- `status-tracking` — keep a task list / changelog in the repo (e.g. `docs/status.md`).
- `integrate-and-verify` — check outputs fit together before reporting back; route failures back.
- `escalate-decisions` — recognize when a choice belongs to the user (rules, scope, spend).

## 2. Meta Agent

**Job:** builds the team itself. Writes and improves the other agents' definitions and skills,
reviews where agents fail or overlap, and keeps the roster small.

Skills:
- `agent-authoring` — write agent definitions (role, scope, tools, model, effort) in `.claude/agents/`.
- `skill-authoring` — write `SKILL.md` files with clear triggers, steps and examples.
- `prompt-review` — audit agent outputs, find gaps/overlaps, tighten prompts.
- `team-retrospective` — after each milestone, propose merging/splitting/retiring agents.

## 3. Product Owner (business level)

**Job:** decides *what* the POC is and when it's done. Protects scope.

Skills:
- `mvp-scoping` — define the smallest useful POC and a "not now" list.
- `user-stories` — write stories with acceptance criteria
  (e.g. "As a player I see the basic-strategy recommendation before I act").
- `success-metrics` — define what proves the concept (plays a full shoe, hints match the
  strategy table 100%, simulation runs 100k hands in < N seconds, deployed URL works).
- `prioritization` — order the backlog by value vs effort.
- `responsible-gambling-framing` — position it as a practice/education tool: no real money,
  no betting with real currency, a clear disclaimer.

## 4. Blackjack Expert (rules + techniques)

**Job:** source of truth for the game and for the techniques being tested. Supplies tables,
rules and expected numbers; reviews the engine for correctness. (Can be split into
"Rules Expert" and "Strategy Expert" later.)

Skills:
- `house-rules` — define the rule set: decks (6), dealer S17/H17, blackjack 3:2, double rules,
  DAS, splits/resplits, split aces, surrender, insurance, penetration (~75%).
- `dealer-and-payout-logic` — exact dealer play, soft/hard totals, push/bust/blackjack resolution.
- `basic-strategy-tables` — hard / soft / pair tables matched to the chosen house rules.
- `card-counting` — Hi-Lo running count, true count, bet spreads; Illustrious 18 deviations (later).
- `expected-values` — reference numbers for validation (house edge with basic strategy ≈ 0.5%
  for typical 6-deck S17 DAS rules; blackjack frequency ≈ 4.8%; dealer bust ≈ 28%).
- `edge-case-catalog` — test scenarios: split aces, A+10 after split, multiple splits, soft 17,
  dealer blackjack with insurance, reshuffle mid-shoe.

## 5. Architect

**Job:** picks the structure so the POC stays simple and Netlify-friendly.

Skills:
- `static-first-architecture` — plain HTML/CSS/JS (or Vite) static site; no backend unless needed.
- `shoe-abstraction` — one `Shoe` interface (`draw(n)`, `remaining`, `shuffle()`) with
  `ApiShoe` (Deck of Cards API, interactive play) and `LocalShoe` (seeded RNG, simulations).
- `module-design` — separate pure game engine (no DOM) from UI and from strategy modules,
  so strategies are plug-ins and the engine is testable.
- `api-integration-design` — caching, batching draws, 404 → new shoe, check `success`,
  keep hands client-side (API piles break with multi-deck shoes).
- `adr-writing` — record decisions in `docs/adr/` (short Architecture Decision Records).

## 6. Game Developer (frontend + engine)

**Job:** builds it.

Skills:
- `javascript-game-engine` — state machine for a round (bet → deal → player actions → dealer → settle).
- `deck-of-cards-api-client` — the fetch wrapper, card-code parsing, value mapping (`0` = ten).
- `blackjack-ui` — table layout, card images from the API, buttons (hit/stand/double/split),
  hint panel, running/true count panel, bankroll.
- `simulation-runner` — run N hands with `LocalShoe` + a strategy plug-in, in a Web Worker so the
  page stays responsive; show results (win rate, EV per hand, bankroll curve).
- `responsive-accessible-ui` — works on phone, keyboard controls, readable contrast.

## 7. QA / Test Engineer

**Job:** proves the engine and the hints are right.

Skills:
- `unit-testing` — Vitest/Jest tests for hand totals, soft aces, dealer play, payouts.
- `strategy-table-verification` — every cell of the strategy table is asserted against the
  expert's reference.
- `simulation-sanity-checks` — long runs land near the expert's expected values (house edge,
  blackjack frequency, dealer bust rate).
- `api-failure-testing` — mocked API: 404 deck, `success:false`, slow/offline network.
- `e2e-smoke-test` — Playwright: load the deployed page, play one hand.

## 8. Netlify Deployment Expert

**Job:** gets it live on Netlify and keeps it there. Netlify only — no other hosting or backend.

Skills:
- `netlify-site-setup` — connect the GitHub repo, build command, publish directory.
- `netlify-toml` — `netlify.toml` with build settings, headers (cache card images,
  Content-Security-Policy that allows `deckofcardsapi.com`), redirects.
- `deploy-previews` — a preview URL per branch/PR; production from `main`.
- `netlify-functions` — only if needed (e.g. a proxy/cache in front of the Deck of Cards API, or
  saving results); otherwise stay static.
- `netlify-cli` — `netlify deploy` / `netlify deploy --prod`, env vars, logs, rollback.
- `post-deploy-check` — run QA's smoke test against the live URL.

## 9. Data / Simulation Analyst (optional, later)

**Job:** answers "which technique is better?" with numbers.

Skills:
- `experiment-design` — same seed / same shoes for every strategy, enough hands for significance.
- `results-statistics` — EV, standard deviation, confidence intervals, risk of ruin.
- `results-visualization` — bankroll curves and comparison charts in the app.

---

## Suggested POC flow

1. **Product Owner** → scope + acceptance criteria.
2. **Blackjack Expert** → house rules, strategy tables, expected values.
3. **Architect** → structure + ADRs.
4. **Game Developer** → engine, API client, UI, then simulation.
5. **QA** → tests pass against the expert's references.
6. **Netlify Deploy Expert** → live URL + smoke test.
7. **Meta Agent** → retrospective, tune agents/skills for the next iteration.

The Orchestrator drives steps 1–7 and reports back to you.

## Keeping it simple

For a first POC, these merges work fine: Product Owner + Blackjack Expert → one
"Blackjack Product Expert"; Architect + Game Developer → one "Builder"; QA stays separate
(it checks the Builder's work). That gives **Orchestrator, Meta, Blackjack Product Expert,
Builder, QA, Netlify** — 6 agents.
