/* ═══════════════════════════════════════════════════════════════
   SETTINGS CONTROLLER
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { actorOf } from '../middleware/auth';
import * as service from '../services/settings.service';

/** Public: Home, About, Services and Contact all read these values. */
export async function get(_req: Request, res: Response) {
  res.json(await service.get());
}

export async function update(req: Request, res: Response) {
  res.json(await service.update(actorOf(req), req.body ?? {}));
}
