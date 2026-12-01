import { Router } from 'express';
import { z } from 'zod';
import { notFound } from '../../lib/errors.js';
import { validate } from '../../middleware/validate.js';
import { leadsRepo } from './leads.repo.js';
import { createLeadSchema, updateLeadSchema } from './leads.schema.js';

const blankToNull = (v?: string) => (v ? v : null);

export const leadsRoutes = Router();
leadsRoutes.get('/', async (_req, res) => res.json({ data: await leadsRepo.list() }));
leadsRoutes.post('/', validate({ body: createLeadSchema }), async (req, res) => {
  const b = req.body as z.infer<typeof createLeadSchema>;
  const lead = await leadsRepo.create({ name: b.name, phone: blankToNull(b.phone), email: blankToNull(b.email), interest: blankToNull(b.interest), notes: blankToNull(b.notes), source: 'manual' });
  res.status(201).json({ data: lead });
});
leadsRoutes.patch('/:id', validate({ params: z.object({ id: z.coerce.number().int().positive() }), body: updateLeadSchema }), async (req, res) => {
  const lead = await leadsRepo.update(Number(req.params.id), req.body);
  if (!lead) throw notFound('Lead not found');
  res.json({ data: lead });
});
