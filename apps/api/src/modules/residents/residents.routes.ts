import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { residentsService } from './residents.service.js';

export const residentsRoutes = Router();
residentsRoutes.get('/', async (_req, res) => res.json({ data: await residentsService.list() }));
residentsRoutes.get('/:id', validate({ params: z.object({ id: z.coerce.number().int().positive() }) }), async (req, res) =>
  res.json({ data: await residentsService.get(Number(req.params.id)) }),
);
