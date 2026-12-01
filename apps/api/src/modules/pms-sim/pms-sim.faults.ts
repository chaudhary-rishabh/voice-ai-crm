import type { RequestHandler } from 'express';
import { env } from '../../config/env.js';
import { sleep } from '../../lib/retry.js';

export const faultInjection: RequestHandler = async (req, res, next) => {
  const mode = req.header('x-pms-faults');
  res.locals.faultMode = mode ?? 'random';
  if (mode === 'off' || mode === 'timeout-after-write') return next();

  const slow = Math.random() < 0.25;
  await sleep(Math.round(Math.random() * (slow ? env.PMS_MAX_DELAY_MS : 80)));

  if (Math.random() < env.PMS_FAULT_RATE) {
    const status = Math.random() < 0.5 ? 500 : 503;
    res.status(status).json({ error: { code: status === 503 ? 'UNAVAILABLE' : 'INTERNAL', message: 'Simulated PMS failure' } });
    return;
  }
  next();
};

const stalledKeys = new Set<string>();

export function shouldStallAfterWrite(mode: string, key: string): boolean {
  if (mode === 'timeout-after-write') {
    if (stalledKeys.has(key)) return false;
    stalledKeys.add(key);
    return true;
  }
  return mode === 'random' && Math.random() < env.PMS_FAULT_RATE;
}
