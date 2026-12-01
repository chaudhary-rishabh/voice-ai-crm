import { rateLimit } from 'express-rate-limit';

const handler = (requestId: string) => ({ error: { code: 'RATE_LIMITED', message: 'Too many attempts, try again in a few minutes', requestId } });

export const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(handler(String(req.id))),
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(handler(String(req.id))),
});
