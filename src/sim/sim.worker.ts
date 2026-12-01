import { type SimMessage, type SimRequest, type SimResult, runSimulation } from './simulate';

// Worker globals typed narrowly so the DOM lib can stay in tsconfig.
const ctx = self as unknown as {
  postMessage(m: SimMessage): void;
  onmessage: ((ev: MessageEvent<SimRequest>) => void) | null;
};

ctx.onmessage = (ev) => {
  const req = ev.data;
  if (req?.type !== 'run') return;
  try {
    const total = req.configs.reduce((a, c) => a + c.rounds, 0);
    let base = 0;
    const results: SimResult[] = [];
    for (const c of req.configs) {
      results.push(runSimulation(c, (done) => ctx.postMessage({ type: 'progress', done: base + done, total })));
      base += c.rounds;
    }
    ctx.postMessage({ type: 'progress', done: total, total });
    ctx.postMessage({ type: 'result', results });
  } catch (e) {
    ctx.postMessage({ type: 'error', message: e instanceof Error ? e.message : String(e) });
  }
};
