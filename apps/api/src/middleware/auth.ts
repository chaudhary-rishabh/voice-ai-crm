import type { RequestHandler } from 'express';
import { verifyAccessToken } from '../lib/jwt.js';
import { unauthorized } from '../lib/errors.js';

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.header('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (!token) throw unauthorized();
  try {
    const claims = verifyAccessToken(token);
    req.user = { id: claims.sub, email: claims.email, name: claims.name };
  } catch {
    throw unauthorized('Session expired');
  }
  next();
};
