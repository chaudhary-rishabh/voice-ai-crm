import { Router } from 'express';
import { z } from 'zod';
import { env, phoneConfigured, voiceConfigured } from '../../config/env.js';
import { badRequest } from '../../lib/errors.js';
import { validate } from '../../middleware/validate.js';
import { pmsClient } from '../pms-client/pms-client.js';
import { createBrowserCall } from './voice.service.js';

const tokenSchema = z.object({
  direction: z.enum(['inbound', 'outbound']),
  residentId: z.number().int().positive().nullable().optional(),
  jobId: z.number().int().positive().optional(),
});

export const voiceRoutes = Router();

voiceRoutes.get('/status', (_req, res) =>
  res.json({ data: { voiceConfigured, phoneConfigured, phoneNumber: env.TWILIO_PHONE_NUMBER || null } }),
);

voiceRoutes.post('/token', validate({ body: tokenSchema }), async (req, res) => {
  const body = req.body as z.infer<typeof tokenSchema>;
  if (body.direction === 'outbound' && !body.residentId) throw badRequest('Choose a resident to call');
  const resident = body.residentId ? await pmsClient.getResident(body.residentId) : null;
  const session = await createBrowserCall(req.user!, {
    direction: body.direction,
    callerPhone: body.direction === 'inbound' ? resident?.phoneE164 ?? null : null,
    residentId: body.direction === 'outbound' ? resident?.id ?? null : null,
    jobId: body.jobId ?? null,
    phone: resident?.phoneE164 ?? null,
  });
  res.status(201).json({ data: session });
});
