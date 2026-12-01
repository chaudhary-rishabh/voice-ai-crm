import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Router } from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { httpLogger } from './middleware/logger.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { requestId } from './middleware/requestId.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { callsRoutes } from './modules/calls/calls.routes.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { leadsRoutes } from './modules/leads/leads.routes.js';
import { pmsSimRoutes } from './modules/pms-sim/pms-sim.routes.js';
import { residentsRoutes } from './modules/residents/residents.routes.js';
import { workOrdersRoutes } from './modules/work-orders/work-orders.routes.js';
import { agentRoutes } from './modules/agent/agent.routes.js';
import { voiceRoutes } from './modules/voice/voice.routes.js';
import { outboundRoutes } from './modules/outbound/outbound.routes.js';
import { evalsRoutes } from './modules/evals/evals.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(requestId);
  app.use(httpLogger);
  app.use(helmet());
  app.use(cors({ origin: env.WEB_ORIGIN.split(',').map((s) => s.trim()), credentials: true }));
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use('/pms-sim/v1', pmsSimRoutes);

  const api = Router();
  api.use(apiLimiter);
  api.use('/auth', authRoutes);
  api.use('/dashboard', requireAuth, dashboardRoutes);
  api.use('/calls', requireAuth, callsRoutes);
  api.use('/residents', requireAuth, residentsRoutes);
  api.use('/work-orders', requireAuth, workOrdersRoutes);
  api.use('/leads', requireAuth, leadsRoutes);
  api.use('/agent', requireAuth, agentRoutes);
  api.use('/voice', requireAuth, voiceRoutes);
  api.use('/outbound', requireAuth, outboundRoutes);
  api.use('/evals', requireAuth, evalsRoutes);
  app.use('/api', api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
