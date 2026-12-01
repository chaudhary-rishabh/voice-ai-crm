import { Router } from 'express';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/client.js';
import { evalResults, evalRuns } from '../../db/schema/index.js';
import { notFound } from '../../lib/errors.js';
import { validate } from '../../middleware/validate.js';

export const evalsRoutes = Router();
evalsRoutes.get('/runs', async (_req, res) => res.json({ data: await db.select().from(evalRuns).orderBy(desc(evalRuns.createdAt)).limit(50) }));
evalsRoutes.get('/runs/:id', validate({ params: z.object({ id: z.coerce.number().int().positive() }) }), async (req, res) => {
  const id = Number(req.params.id);
  const [run] = await db.select().from(evalRuns).where(eq(evalRuns.id, id));
  if (!run) throw notFound('Eval run not found');
  res.json({ data: { ...run, results: await db.select().from(evalResults).where(eq(evalResults.runId, id)).orderBy(evalResults.scenarioId) } });
});
