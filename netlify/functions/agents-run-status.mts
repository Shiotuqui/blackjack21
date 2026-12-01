import type { Config } from '@netlify/functions';
import { prodDeps } from './_lib/deps';
import { runStatusHandler } from './_lib/handlers';

export default (req: Request) => runStatusHandler(req, prodDeps());
export const config: Config = { path: '/api/agents/run-status' };
