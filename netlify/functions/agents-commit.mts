import type { Config } from '@netlify/functions';
import { prodDeps } from './_lib/deps';
import { commitHandler } from './_lib/handlers';

export default (req: Request) => commitHandler(req, prodDeps());
export const config: Config = { path: '/api/agents/commit' };
