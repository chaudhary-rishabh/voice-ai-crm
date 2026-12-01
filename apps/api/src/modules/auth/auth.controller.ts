import type { CookieOptions, Request, Response } from 'express';
import { env, isProd } from '../../config/env.js';
import { authService } from './auth.service.js';

export const REFRESH_COOKIE = 'refresh_token';
const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: isProd || env.COOKIE_CROSS_SITE,
  sameSite: env.COOKIE_CROSS_SITE ? 'none' : 'lax',
  path: '/api/auth',
  maxAge: 7 * 24 * 3600 * 1000,
});
const meta = (req: Request) => ({ userAgent: req.header('user-agent'), ip: req.ip });

function sendTokens(res: Response, out: { accessToken: string; refreshToken: string; user: unknown }, status = 200) {
  res.cookie(REFRESH_COOKIE, out.refreshToken, cookieOptions());
  res.status(status).json({ accessToken: out.accessToken, user: out.user });
}

export const authController = {
  signup: async (req: Request, res: Response) => sendTokens(res, await authService.signup(req.body, meta(req)), 201),
  login: async (req: Request, res: Response) => sendTokens(res, await authService.login(req.body, meta(req))),
  refresh: async (req: Request, res: Response) => {
    try {
      sendTokens(res, await authService.refresh(req.cookies?.[REFRESH_COOKIE], meta(req)));
    } catch (err) {
      res.clearCookie(REFRESH_COOKIE, { ...cookieOptions(), maxAge: undefined });
      throw err;
    }
  },
  logout: async (req: Request, res: Response) => {
    await authService.logout(req.cookies?.[REFRESH_COOKIE]);
    res.clearCookie(REFRESH_COOKIE, { ...cookieOptions(), maxAge: undefined });
    res.status(204).end();
  },
  me: async (req: Request, res: Response) => res.json({ user: await authService.me(req.user!.id) }),
};
