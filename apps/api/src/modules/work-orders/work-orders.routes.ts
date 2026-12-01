import { Router } from 'express';
import { pmsClient } from '../pms-client/pms-client.js';

export const workOrdersRoutes = Router();
workOrdersRoutes.get('/', async (_req, res) => res.json({ data: await pmsClient.listWorkOrders() }));
