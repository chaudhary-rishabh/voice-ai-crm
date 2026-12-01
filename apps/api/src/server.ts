import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './db/client.js';
import { logger } from './lib/logger.js';

const server = createApp().listen(env.PORT, () => logger.info(`API listening on :${env.PORT}`));

const shutdown = (signal: string) => {
  logger.info(`${signal} received, shutting down`);
  server.close(() => pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
