// Background function (name ends in -background → Netlify answers 202 at once and lets it run up to 15 min).
// Invoked only by /api/agents/run; no custom path.
import { AGENTS, LEAD_ID } from './_lib/agents';
import { GitHub, githubOptionsFromEnv } from './_lib/github';
import { checkAuth } from './_lib/http';
import { executeRun, parseHistory } from './_lib/run';
import { anthropicModelCall } from './_lib/runner';
import { blobRunStore, isRunId } from './_lib/store';

export default async (req: Request): Promise<void> => {
  if (checkAuth(req)) {
    console.error('agent-worker-background: unauthorized call ignored');
    return;
  }
  const body = (await req.json().catch(() => null)) as { runId?: unknown; agentId?: unknown; messages?: unknown } | null;
  const history = parseHistory(body?.messages);
  if (!body || !isRunId(body.runId) || typeof body.agentId !== 'string' || typeof history === 'string') {
    console.error('agent-worker-background: bad payload');
    return;
  }
  await executeRun(body.runId, body.agentId, history, {
    store: blobRunStore(),
    github: new GitHub(githubOptionsFromEnv()),
    callModel: anthropicModelCall(),
    agents: AGENTS,
    leadId: LEAD_ID,
  });
};
