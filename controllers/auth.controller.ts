/* ═══════════════════════════════════════════════════════════════
   AUTH CONTROLLER
   Thin: read the request, delegate to the service, set the session
   cookie, shape the response. No business rules live here.
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { ADMIN_COOKIE, USER_COOKIE, clearSessionCookie, setSessionCookie } from '../utils/cookies';
import { sessionTokenOf } from '../middleware/auth';
import * as service from '../services/auth.service';
import type { Portal } from '../services/auth.service';

const cookieFor = (portal: Portal) => (portal === 'admin' ? ADMIN_COOKIE : USER_COOKIE);

export function signUpHandler(portal: Portal) {
  return async (req: Request, res: Response) => {
    const user = portal === 'admin'
      ? await service.adminSignUp(req.body ?? {})
      : await service.signUp(req.body ?? {});
    res.status(201).json(user);
  };
}

export function signInHandler(portal: Portal) {
  return async (req: Request, res: Response) => {
    const result = await service.signIn(portal, req.body ?? {});
    setSessionCookie(res, cookieFor(portal), result.token, { maxAgeSeconds: result.maxAgeSeconds });
    res.json(result.user);
  };
}

export function signOutHandler(portal: Portal) {
  return async (req: Request, res: Response) => {
    await service.signOut(sessionTokenOf(req, portal));
    clearSessionCookie(res, cookieFor(portal));
    res.json(null);
  };
}

export function meHandler(portal: Portal) {
  return async (req: Request, res: Response) => {
    const current = portal === 'admin' ? req.admin ?? null : req.user ?? null;
    res.json(current);
  };
}

export function resetPasswordHandler(portal: Portal) {
  return async (req: Request, res: Response) => {
    await service.resetPassword(portal, req.body ?? {});
    res.json(null);
  };
}
