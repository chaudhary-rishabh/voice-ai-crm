import type { RequestHandler } from 'express';
import crypto from 'node:crypto';

declare global {

  namespace Express {
    interface Request {
      id: string;
      user?: { id: string; email: string; name: string };
    }
  }
}

export const requestId: RequestHandler = (req, res, next) => {
  const incoming = req.header('x-request-id');
  req.id = incoming && incoming.length <= 64 ? incoming : crypto.randomUUID();
  res.setHeader('x-request-id', req.id);
  next();
};
