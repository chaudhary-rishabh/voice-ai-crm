import { Router } from 'express';
import { z } from 'zod';
import { notFound } from '../../lib/errors.js';
import { validate } from '../../middleware/validate.js';
import { callsRepo } from './calls.repo.js';

export const callsRoutes = Router();
callsRoutes.get('/', async (_req, res) => res.json({ data: await callsRepo.list() }));
callsRoutes.get('/:id', validate({ params: z.object({ id: z.string().uuid() }) }), async (req, res) => {
  const call = await callsRepo.get(String(req.params.id));
  if (!call) throw notFound('Call not found');
  res.json({ data: call });
});
