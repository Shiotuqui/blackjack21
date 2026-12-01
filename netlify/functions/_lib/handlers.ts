// Endpoint logic with injectable dependencies; the netlify/functions/*.mts files are thin wrappers.
import { GitHub, GitHubError, type GitHubOptions } from './github';
import { checkAuth, errorJson, json, requireEnv } from './http';
import { PathError, validatePath } from './paths';
import { commitMessage, newRunRecord, parseHistory } from './run';
import { isRunId, type RunStore } from './store';
import type { AgentDef } from './types';

export interface HandlerDeps {
  env: Record<string, string | undefined>;
  store: () => RunStore;
  agents: readonly AgentDef[];
  github: (opts: GitHubOptions) => GitHub;
  fetch: typeof fetch;
  uuid: () => string;
}

const readJson = async (req: Request): Promise<Record<string, unknown> | null> => {
  try {
    const v: unknown = await req.json();
    return typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

export async function rosterHandler(req: Request, d: HandlerDeps): Promise<Response> {
  if (req.method !== 'GET') return errorJson(405, 'Use GET');
  const denied = checkAuth(req, d.env);
  if (denied) return denied;
  return json(d.agents.map(({ id, name, role, description, color }) => ({ id, name, role, description, color })));
}

export const WORKER_PATH = '/.netlify/functions/agent-worker-background';

export async function runHandler(req: Request, d: HandlerDeps): Promise<Response> {
  if (req.method !== 'POST') return errorJson(405, 'Use POST');
  const denied = checkAuth(req, d.env) ?? requireEnv(['ANTHROPIC_API_KEY', 'GITHUB_TOKEN'], d.env);
  if (denied) return denied;
  const body = await readJson(req);
  if (!body) return errorJson(400, 'Body must be JSON');
  const agentId = body.agentId;
  if (typeof agentId !== 'string' || !d.agents.some((a) => a.id === agentId)) return errorJson(400, 'Unknown agentId');
  const messages = parseHistory(body.messages);
  if (typeof messages === 'string') return errorJson(400, messages);

  const runId = d.uuid();
  await d.store().set(newRunRecord(runId, agentId));
  const res = await d.fetch(new URL(WORKER_PATH, req.url), {
    method: 'POST',
    body: JSON.stringify({ runId, agentId, messages }),
    headers: { 'content-type': 'application/json', 'x-agents-key': req.headers.get('x-agents-key') ?? '' },
  });
  if (!res.ok && res.status !== 202) return errorJson(502, `Could not start the agent worker (${res.status})`);
  return json({ runId }, 202);
}

export async function runStatusHandler(req: Request, d: HandlerDeps): Promise<Response> {
  if (req.method !== 'GET') return errorJson(405, 'Use GET');
  const denied = checkAuth(req, d.env);
  if (denied) return denied;
  const runId = new URL(req.url).searchParams.get('runId');
  if (!isRunId(runId)) return errorJson(400, 'Missing or invalid runId');
  const record = await d.store().get(runId);
  return record ? json(record) : errorJson(404, 'Run not found');
}

export async function commitHandler(req: Request, d: HandlerDeps): Promise<Response> {
  if (req.method !== 'POST') return errorJson(405, 'Use POST');
  const denied = checkAuth(req, d.env) ?? requireEnv(['GITHUB_TOKEN'], d.env);
  if (denied) return denied;
  const body = await readJson(req);
  if (!body || !isRunId(body.runId)) return errorJson(400, 'Body needs a valid runId');
  const store = d.store();
  const record = await store.get(body.runId);
  if (!record) return errorJson(404, 'Run not found');
  if (record.status === 'running') return errorJson(409, 'The run is still in progress');
  if (record.status === 'committed') return errorJson(409, 'This run was already committed');
  const changes = Object.values(record.changes);
  if (!changes.length) return errorJson(400, 'No changes to commit');
  try {
    for (const c of changes) if (validatePath(c.path) !== c.path) throw new PathError(`invalid path ${c.path}`);
  } catch (e) {
    return errorJson(400, (e as Error).message);
  }

  const message = commitMessage(body.message, record);
  const gh = d.github({
    token: d.env.GITHUB_TOKEN ?? '',
    repo: d.env.GITHUB_REPO || 'Shiotuqui/blackjack21',
    branch: d.env.GITHUB_BRANCH || 'main',
    fetch: d.fetch,
  });
  try {
    const { sha, url } = await gh.commit(changes, message);
    record.status = 'committed';
    record.commit = { sha, url, message };
    record.events.push({ t: Date.now(), agent: 'You', kind: 'info', text: `Committed ${sha.slice(0, 7)} to ${gh.opts.branch}` });
    await store.set(record);
    return json({ sha, url });
  } catch (e) {
    if (e instanceof GitHubError) {
      const status = e.status === 409 || e.status === 422 ? 409 : 502;
      const hint = e.status === 401 || e.status === 403 ? ' Check GITHUB_TOKEN (needs Contents: read & write on the repo).' : '';
      return errorJson(status, `${e.message}${hint}`);
    }
    throw e;
  }
}
