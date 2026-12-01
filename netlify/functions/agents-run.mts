import type { Config } from '@netlify/functions';
import { prodDeps } from './_lib/deps';
import { runHandler } from './_lib/handlers';

export default (req: Request) => runHandler(req, prodDeps());
export const config: Config = { path: '/api/agents/run' };
