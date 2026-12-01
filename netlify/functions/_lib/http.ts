import { timingSafeEqual, createHash } from 'node:crypto';

export const json = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export const errorJson = (status: number, error: string): Response => json({ error }, status);

export const NOT_CONFIGURED = 'Agents console not configured';

/** Constant-time string compare (hash first so lengths never leak). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Returns an error Response when the request is not allowed, or null when it is.
 * 503 if AGENTS_PASSWORD is unset, 401 if the x-agents-key header is missing or wrong.
 */
export function checkAuth(req: Request, env: Record<string, string | undefined> = process.env): Response | null {
  const expected = env.AGENTS_PASSWORD;
  if (!expected) return errorJson(503, NOT_CONFIGURED);
  const given = req.headers.get('x-agents-key') ?? '';
  if (!given || !safeEqual(given, expected)) return errorJson(401, 'Wrong or missing agents password');
  return null;
}

/** 503 unless every listed env var is set. */
export function requireEnv(names: string[], env: Record<string, string | undefined> = process.env): Response | null {
  const missing = names.filter((n) => !env[n]);
  return missing.length ? errorJson(503, `${NOT_CONFIGURED}: missing ${missing.join(', ')}`) : null;
}
