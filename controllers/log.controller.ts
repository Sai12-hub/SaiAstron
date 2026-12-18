/* ═══════════════════════════════════════════════════════════════
   LOG CONTROLLER
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import * as service from '../services/log.service';

export async function list(req: Request, res: Response) {
  const limit = req.query.limit === undefined ? undefined : Number(req.query.limit);
  res.json(await service.list(limit));
}
