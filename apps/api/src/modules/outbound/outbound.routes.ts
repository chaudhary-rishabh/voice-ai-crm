import { Router } from 'express';
import { z } from 'zod';
import { e164 } from '../../lib/phone.js';
import { validate } from '../../middleware/validate.js';
import { outboundRepo } from './outbound.repo.js';
import { outboundService } from './outbound.service.js';

export const outboundRoutes = Router();
outboundRoutes.get('/jobs', async (_req, res) => res.json({ data: await outboundRepo.list() }));
outboundRoutes.post('/run', async (_req, res) => res.json({ data: await outboundService.run() }));
outboundRoutes.post(
  '/call',
  validate({
    body: z.object({
      residentId: z.number().int().positive(),
      purpose: z.enum(['rent', 'callback']).default('callback'),
      allowOutsideHours: z.boolean().default(false),
    }),
  }),
  async (req, res) => res.status(201).json({ data: await outboundService.callNow(req.body) }),
);
outboundRoutes.post('/opt-outs', validate({ body: z.object({ phone: e164 }) }), async (req, res) => {
  await outboundRepo.addOptOut(req.body.phone);
  res.status(201).json({ data: { ok: true } });
});
