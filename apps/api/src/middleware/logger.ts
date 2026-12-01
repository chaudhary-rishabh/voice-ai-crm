import { pinoHttp } from 'pino-http';
import { logger } from '../lib/logger.js';

export const httpLogger = pinoHttp({
  logger,
  genReqId: (req) => (req as unknown as { id: string }).id,
  customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'),
  serializers: { req: (req) => ({ id: req.id, method: req.method, url: req.url }) },
});
