// Typed localStorage with defaults; never throws (private mode, quota, SSR).
export const KEYS = {
  bankroll: 'bj21.bankroll',
  countPanel: 'bj21.countPanel',
  firstRunDone: 'bj21.firstRunDone',
  reducedMotion: 'bj21.reducedMotion',
  hintMode: 'bj21.hintMode',
  bet: 'bj21.bet',
} as const;

export function load<T>(key: string, fallback: T, valid?: (v: unknown) => v is T): T {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (raw == null) return fallback;
    const v: unknown = JSON.parse(raw);
    if (valid) return valid(v) ? v : fallback;
    return typeof v === typeof fallback ? (v as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}
