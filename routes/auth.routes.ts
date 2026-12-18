/* ═══════════════════════════════════════════════════════════════
   AUTH ROUTES
     Candidate portal  →  /api/auth/*
     Admin portal      →  /api/admin/auth/*
   The two portals keep separate cookies, exactly as before.
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/auth.controller';
import type { Portal } from '../services/auth.service';

function portalRoutes(portal: Portal): Router {
  const router = Router();

  router.post('/signup', asyncHandler(controller.signUpHandler(portal)));
  router.post('/signin', asyncHandler(controller.signInHandler(portal)));
  router.post('/signout', asyncHandler(controller.signOutHandler(portal)));
  router.get('/me', asyncHandler(controller.meHandler(portal)));
  router.post('/reset-password', asyncHandler(controller.resetPasswordHandler(portal)));

  return router;
}

export const authRoutes = portalRoutes('user');
export const adminAuthRoutes = portalRoutes('admin');
