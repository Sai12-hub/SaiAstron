/* ═══════════════════════════════════════════════════════════════
   SUBSCRIBERS CONTROLLER
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { actorOf } from '../middleware/auth';
import * as service from '../services/subscribers.service';

export async function subscribe(req: Request, res: Response) {
  const email = (req.body ?? {}).email;
  res.status(201).json(await service.subscribe(email));
}

export async function list(_req: Request, res: Response) {
  res.json(await service.list());
}

export async function remove(req: Request, res: Response) {
  await service.remove(actorOf(req), service.asSubscriberId(req.params.id));
  res.json(null);
}
