import { randomUUID } from 'node:crypto';
import { AGENTS } from './agents';
import { GitHub } from './github';
import type { HandlerDeps } from './handlers';
import { blobRunStore } from './store';

export const prodDeps = (): HandlerDeps => ({
  env: process.env,
  store: blobRunStore,
  agents: AGENTS,
  github: (o) => new GitHub(o),
  fetch: (input, init) => fetch(input, init),
  uuid: randomUUID,
});
