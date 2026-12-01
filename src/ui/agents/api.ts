import type { AgentInfo, RunRecord } from './types';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const NOT_CONFIGURED_HELP =
  'Set ANTHROPIC_API_KEY, GITHUB_TOKEN and AGENTS_PASSWORD in Netlify — see docs/deploy/agents-console.md';

async function call<T>(key: string, path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers: { 'x-agents-key': key, ...(init.body ? { 'content-type': 'application/json' } : {}) },
    });
  } catch {
    throw new ApiError(0, 'Network error — check your connection and try again.');
  }
  const type = res.headers.get('content-type') ?? '';
  if (!type.includes('application/json')) {
    throw new ApiError(res.status, 'The agents API is not available here. It runs on Netlify (use `npx netlify dev` locally).');
  }
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    if (res.status === 503) throw new ApiError(503, `${data.error ?? 'Agents console not configured'}. ${NOT_CONFIGURED_HELP}`);
    throw new ApiError(res.status, data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export const getRoster = (key: string) => call<AgentInfo[]>(key, '/api/agents/roster');

export const startRun = (key: string, agentId: string, messages: { role: 'user' | 'assistant'; content: string }[]) =>
  call<{ runId: string }>(key, '/api/agents/run', { method: 'POST', body: JSON.stringify({ agentId, messages }) });

export const getRun = (key: string, runId: string) =>
  call<RunRecord>(key, `/api/agents/run-status?runId=${encodeURIComponent(runId)}`);

export const commitRun = (key: string, runId: string, message: string) =>
  call<{ sha: string; url: string }>(key, '/api/agents/commit', { method: 'POST', body: JSON.stringify({ runId, message }) });
