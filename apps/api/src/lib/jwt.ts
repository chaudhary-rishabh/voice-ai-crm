import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export type AccessClaims = { sub: string; email: string; name: string };
export const ACCESS_TTL_SECONDS = 15 * 60;

export const signAccessToken = (claims: AccessClaims) =>
  jwt.sign(claims, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL_SECONDS, algorithm: 'HS256' });

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] }) as AccessClaims & jwt.JwtPayload;
