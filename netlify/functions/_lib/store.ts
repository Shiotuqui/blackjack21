import { getStore } from '@netlify/blobs';
import type { RunRecord } from './types';

/** Minimal persistence the functions need; Netlify Blobs in prod, in-memory in tests. */
export interface RunStore {
  get(runId: string): Promise<RunRecord | null>;
  set(record: RunRecord): Promise<void>;
}

export const RUN_STORE_NAME = 'agent-runs';

export function blobRunStore(): RunStore {
  const store = getStore({ name: RUN_STORE_NAME, consistency: 'strong' });
  return {
    async get(runId) {
      return ((await store.get(runId, { type: 'json' })) as RunRecord | null) ?? null;
    },
    async set(record) {
      await store.setJSON(record.runId, record);
    },
  };
}

export function memoryRunStore(): RunStore & { data: Map<string, RunRecord> } {
  const data = new Map<string, RunRecord>();
  return {
    data,
    async get(runId) {
      const r = data.get(runId);
      return r ? structuredClone(r) : null;
    },
    async set(record) {
      data.set(record.runId, structuredClone(record));
    },
  };
}

export const isRunId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v);

/**
 * Keeps a run record in memory and writes it to the store at most once per `intervalMs`
 * (trailing write guaranteed). `flush()` forces an immediate write.
 */
export class RunRecorder {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private lastWrite = 0;
  private writing: Promise<void> = Promise.resolve();

  constructor(
    readonly record: RunRecord,
    private readonly store: RunStore,
    private readonly intervalMs = 1000,
  ) {}

  touch(): void {
    if (this.timer) return;
    const wait = Math.max(0, this.lastWrite + this.intervalMs - Date.now());
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.write();
    }, wait);
  }

  async flush(): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    await this.write();
  }

  private write(): Promise<void> {
    this.lastWrite = Date.now();
    const snapshot = structuredClone(this.record);
    this.writing = this.writing.then(() => this.store.set(snapshot)).catch((e: unknown) => {
      console.error('agent-runs write failed', e);
    });
    return this.writing;
  }
}
