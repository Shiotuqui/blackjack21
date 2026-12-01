# Agents console: setup guide

## 1. What it does
The **Agents** page on the live site lets you chat with Ace (or any team agent). Agents
propose code/doc changes as a diff. You review it and click **Commit to main**; the commit
lands on GitHub and Netlify redeploys the site automatically.

## 2. Anthropic API key
1. Go to https://console.anthropic.com → **Settings → API keys → Create key**. Copy it once.
2. Billing is per use on that Anthropic account.
3. In **Settings → Limits** (billing), set a **monthly spend limit** you are comfortable with.

## 3. GitHub fine-grained personal access token
1. github.com → your avatar → **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token**.
2. Name: `blackjack21-agents-console`. Expiration: short, e.g. **90 days**.
3. Repository access: **Only select repositories** → `Shiotuqui/blackjack21`.
4. Permissions → Repository permissions: **Contents = Read and write**
   (Metadata = Read-only is added automatically). Nothing else.
5. Generate and copy the token.

## 4. Netlify environment variables
Netlify → your site → **Project configuration → Environment variables → Add a variable**.
For each one: scope **Functions**, tick **Contains secret values**.

| Variable | Required | Value |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | yes | key from step 2 |
| `GITHUB_TOKEN` | yes | token from step 3 |
| `AGENTS_PASSWORD` | yes | a long random passphrase (e.g. 5+ random words) |
| `GITHUB_REPO` | no | default `Shiotuqui/blackjack21` |
| `GITHUB_BRANCH` | no | default `main` |
| `AGENTS_MODEL` | no | default `claude-opus-5-5` |
| `AGENTS_MAX_RUN_TOKENS` | no | per-run token guard, default 4,000,000 |

Then **Deploys → Trigger deploy → Deploy site**. Env var changes only apply after a new deploy.

## 5. Use it
1. Open the site → **Agents** tab.
2. Enter the `AGENTS_PASSWORD`.
3. Pick **Ace**.
4. Ask, e.g. *"Ask Kai to make the hit button bigger."*
5. Review the proposed diff carefully.
6. Click **Commit to main**.
7. Watch Netlify → **Deploys** until the new deploy is **Published**, then reload the site.

## 6. Notes
- **Background Functions:** the console uses one (`agent-worker-background`). Check your Netlify
  plan supports them: after deploying, Netlify → **Functions** should list
  `agent-worker-background`.
- **Secrets:** never paste keys or tokens into the chat, code, issues or commits.
  They live only in Netlify env vars.
- **Leaked key?** Revoke it immediately (Anthropic console / GitHub token page), create a new
  one, update the Netlify variable and trigger a deploy.
- **No tests from the console:** agents cannot run tests or builds there. Review every diff;
  for bigger changes, prefer a branch + deploy preview via Claude Code.
- **Rollback:** Netlify → **Deploys** → pick the previous good deploy → **Publish deploy**
  (instant), and/or `git revert <commit>` on `main` to undo it in the code.

## 7. How it works (Kai)
- `npm run build` → `prebuild` → `scripts/build-agents.mjs` bundles `.claude/agents/*.md` + skills +
  knowledge into `netlify/functions/_generated/agents.json` (gitignored).
- `POST /api/agents/run` stores the run in Netlify Blobs (`agent-runs`) and starts
  `agent-worker-background` (≤ 15 min); the page polls `/api/agents/run-status` every 1.5 s.
- `POST /api/agents/commit` uses the Git Data API (non-force ref update). If a staged file changed on
  the branch after the agent read it, the commit is refused (409) — ask the agent again.
- Limits per run: 30 model turns per agent, 8 delegations, token guard, ≈14 min wall clock.
- Local: `npx netlify-cli dev` (Vite + functions + local Blobs). Plain `npm run dev` has no `/api`.

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| "Agents console not configured" (HTTP 503) | Required env vars missing, or no deploy since adding them | Check step 4 names/scope (Functions), then Trigger deploy |
| HTTP 401 | Wrong password | Re-enter `AGENTS_PASSWORD` exactly (case-sensitive) |
| Commit fails with 403 / 404 | Token lacks access to the repo or Contents write, or expired | Regenerate token per step 3, update `GITHUB_TOKEN`, redeploy; check `GITHUB_REPO`/`GITHUB_BRANCH` |
| Commit refused (409) | `main` changed those files after the agent read them | Send the request again so the agent works on the new version |
| Run stuck on "running" | Background worker failed or timed out | Netlify → **Logs → Functions → agent-worker-background**; check API key, spend limit, plan support |
