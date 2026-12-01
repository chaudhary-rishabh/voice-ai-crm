import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { outboundRepo } from './outbound.repo.js';
import { outboundService } from './outbound.service.js';

export const outboundRoutes = Router();
outboundRoutes.get('/jobs', async (_req, res) => res.json({ data: await outboundRepo.list() }));
outboundRoutes.post('/run', async (_req, res) => res.json({ data: await outboundService.run() }));
outboundRoutes.post('/opt-outs', validate({ body: z.object({ phone: z.string().regex(/^\+\d{8,15}$/, 'Use E.164, like +15125550100') }) }), async (req, res) => {
  await outboundRepo.addOptOut(req.body.phone);
  res.status(201).json({ data: { ok: true } });
});
