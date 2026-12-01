/**
 * Validates a repo-relative path the agents may read or change. Returns the normalized path or
 * throws PathError. Rejects absolute paths, `..`, `.git/`, `node_modules/` and anything `.env*`.
 */
export class PathError extends Error {}

export function validatePath(raw: unknown, { allowRoot = false } = {}): string {
  if (typeof raw !== 'string') throw new PathError('path must be a string');
  const p = raw.trim().replace(/^\.\/+/, '').replace(/\/+$/, '');
  if (p === '') {
    if (allowRoot) return '';
    throw new PathError('path is empty');
  }
  if (p.length > 300) throw new PathError('path is too long');
  if (p.startsWith('/') || /^[a-zA-Z]:/.test(p) || p.includes('\\')) throw new PathError(`absolute or Windows path not allowed: ${p}`);
  if (/[\u0000-\u001f]/.test(p)) throw new PathError('path contains control characters');
  const segs = p.split('/');
  for (const s of segs) {
    if (s === '' || s === '.' || s === '..') throw new PathError(`invalid path segment in ${p}`);
    if (s === '.git') throw new PathError(`.git/ is off limits: ${p}`);
    if (s === 'node_modules') throw new PathError(`node_modules/ is off limits: ${p}`);
    if (s.startsWith('.env')) throw new PathError(`.env files are off limits: ${p}`);
  }
  return p;
}
