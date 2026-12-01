import { Router } from 'express';
import { count, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { leads } from '../../db/schema/index.js';
import { callsRepo } from '../calls/calls.repo.js';
import { pmsClient } from '../pms-client/pms-client.js';

export const dashboardRoutes = Router();

dashboardRoutes.get('/stats', async (_req, res) => {
  const [calls, workOrders, newLeads, totalLeads, recent] = await Promise.all([
    callsRepo.stats(),
    pmsClient.listWorkOrders().catch(() => null),
    db.select({ n: count() }).from(leads).where(eq(leads.status, 'new')),
    db.select({ n: count() }).from(leads),
    callsRepo.list(6),
  ]);
  res.json({
    data: {
      ...calls,
      openWorkOrders: workOrders ? workOrders.filter((w) => w.status !== 'done').length : null,
      emergencyWorkOrders: workOrders ? workOrders.filter((w) => w.priority === 'emergency' && w.status !== 'done').length : null,
      newLeads: newLeads[0].n,
      totalLeads: totalLeads[0].n,
      recentCalls: recent,
    },
  });
});
