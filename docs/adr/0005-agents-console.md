# 0005. Agents console: chat with the team in the app, changes committed on approval
Date: 2026-12-01 · Status: accepted (decided by Ace)

## Context
The user wants an "Agents" page in the app to chat with Ace (orchestrator) or a single agent and let
the agents change the app. Constraints: Netlify is the only host, so this is the first server-side code
(ADR 0001 said "no server unless an ADR says so"). Secrets must stay out of the browser, and the agents
must not change `main` without a human approving it. Agent loops can run for minutes, which is longer
than normal function timeouts.

Options considered:
- **Claude Managed Agents** (Anthropic runs the loop in a sandbox that could run tests and git itself).
  A strong option for later, but it moves the agent runtime off Netlify and is in beta.
- **Claude Agent SDK inside a function**: needs a filesystem and a long runtime. Not a fit for serverless.
- **Direct commits without review**: rejected for safety.
- **GitHub OAuth login**: deferred to later. A shared password is enough for the POC.

## Decision
- **Runtime**: Netlify Functions (v2) handle the API, and one Netlify Background Function,
  `agent-worker-background` (runs up to 15 min), runs the agent loop on the Claude Messages API
  (`@anthropic-ai/sdk`). The model defaults to `claude-opus-5-5` and can be changed with `AGENTS_MODEL`.
  Responses stream, refusals fall back to a safe reply on the server, and the system prompt uses prompt caching.
- **Progress**: run state and transcript go to Netlify Blobs. The browser polls a status function
  (no websockets).
- **Prompts**: agent system prompts are generated at build time from `.claude/agents`, `.claude/skills`
  and `agents/*/knowledge`. Claude Code and the console read the same files, so they cannot drift apart.
- **Tools**: `list_files`, `read_file` and `search_code` read the repo through the GitHub API.
  `propose_file_change` and `propose_delete` only stage changes for the current run.
  Only Ace gets `delegate_to_agent`.
- **Human in the loop**: staged changes reach `main` only when the user clicks "Commit to main". The
  commit goes through the GitHub Git Data API with a fine-grained token limited to this repo
  (Contents: read/write). Netlify then redeploys on its own.
- **Auth and secrets**: a shared password, `AGENTS_PASSWORD`, is checked on the server. The Anthropic key,
  GitHub token and password live only in Netlify env vars and never reach the browser.
- **Boundaries**: function code lives in `netlify/functions/`, and the console UI lives in `src/ui/agents/`.
  The engine, shoe, strategy and sim layers stay untouched and never import the agent code.

## Consequences
- Good: the whole feature runs on Netlify, one set of agent definitions serves Claude Code and the app,
  and every change gets a human review plus an auditable commit.
- Bad: agents cannot run npm or the tests from the console. The user's review and the Netlify build
  are the only checks, and a broken commit to `main` breaks the deploy until it is fixed or reverted.
- Every message costs money on the user's Anthropic account. Prompt caching keeps this down,
  and we should also add a per-run token or turn limit.
- Whether background functions are available depends on the Netlify plan. **Verify before building.**
- Password auth is only good enough for a POC. It needs rate limiting on the login check and a move
  to GitHub OAuth before anyone else uses the app.
- Follow-ups: add `@anthropic-ai/sdk` and `@netlify/blobs` to `docs/architecture/dependencies.md`,
  document the env vars in `docs/deploy/`, and reconsider Managed Agents once it is out of beta.
