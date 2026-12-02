import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { AppError, badRequest, notFound } from '../../lib/errors.js';
import { sleep } from '../../lib/retry.js';
import { validate } from '../../middleware/validate.js';
import { e164 } from '../../lib/phone.js';
import { faultInjection, shouldStallAfterWrite } from './pms-sim.faults.js';
import { pmsRepo } from './pms-sim.repo.js';
import { pmsService } from './pms-sim.service.js';

const requireApiKey: RequestHandler = (req, _res, next) => {
  if (req.header('x-pms-api-key') !== env.PMS_API_KEY) throw new AppError(401, 'UNAUTHORIZED', 'Invalid PMS API key');
  next();
};

const idParam = z.object({ id: z.coerce.number().int().positive() });
const createWorkOrder = z.object({
  unitId: z.number().int().positive(),
  residentId: z.number().int().positive().nullable().optional(),
  category: z.string().min(1).max(40),
  priority: z.enum(['emergency', 'urgent', 'routine']),
  description: z.string().min(1).max(1000),
  permissionToEnter: z.boolean(),
});

export const pmsSimRoutes = Router();
pmsSimRoutes.use(requireApiKey, faultInjection);

pmsSimRoutes.get('/residents', validate({ query: z.object({ phone: z.string().optional() }) }), async (req, res) => {
  res.json({ data: await pmsRepo.listResidents((req.query as { phone?: string }).phone) });
});
pmsSimRoutes.get('/residents/overdue', async (_req, res) => {
  res.json({ data: await pmsService.overdue() });
});
pmsSimRoutes.get('/residents/:id', validate({ params: idParam }), async (req, res) => {
  res.json({ data: await pmsService.residentDetail(Number(req.params.id)) });
});
pmsSimRoutes.patch('/residents/:id', validate({ params: idParam, body: z.object({ phoneE164: e164 }) }), async (req, res) => {
  const id = Number(req.params.id);
  if (!(await pmsRepo.updateResidentPhone(id, req.body.phoneE164))) throw notFound('Resident not found');
  res.json({ data: await pmsService.residentDetail(id) });
});
pmsSimRoutes.get('/residents/:id/balance', validate({ params: idParam }), async (req, res) => {
  res.json({ data: await pmsService.balance(Number(req.params.id)) });
});
pmsSimRoutes.post('/residents/:id/notes', validate({ params: idParam, body: z.object({ body: z.string().min(1).max(2000) }) }), async (req, res) => {
  const id = Number(req.params.id);
  if (!(await pmsRepo.getResident(id))) throw notFound('Resident not found');
  res.status(201).json({ data: await pmsRepo.addNote(id, req.body.body) });
});

pmsSimRoutes.get('/units', validate({ query: z.object({ status: z.enum(['vacant', 'occupied']).optional() }) }), async (req, res) => {
  res.json({ data: await pmsRepo.listUnits((req.query as { status?: 'vacant' | 'occupied' }).status) });
});
pmsSimRoutes.get('/units/:id', validate({ params: idParam }), async (req, res) => {
  const unit = await pmsRepo.getUnit(Number(req.params.id));
  if (!unit) throw notFound('Unit not found');
  res.json({ data: unit });
});

pmsSimRoutes.get('/work-orders', async (_req, res) => {
  res.json({ data: await pmsRepo.listWorkOrders() });
});
pmsSimRoutes.post('/work-orders', validate({ body: createWorkOrder }), async (req, res) => {
  const key = req.header('idempotency-key');
  if (!key || key.length > 200) throw badRequest('Idempotency-Key header is required');
  const result = await pmsRepo.createWorkOrderIdempotent(key, req.body);
  if (!result.replayed && shouldStallAfterWrite(res.locals.faultMode, key)) {

    await sleep(4500);
  }
  res.setHeader('Idempotent-Replayed', String(result.replayed));
  res.status(result.replayed ? 200 : 201).json({ data: result.body });
});
