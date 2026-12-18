/* ═══════════════════════════════════════════════════════════════
   USERS CONTROLLER — admin user management
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { actorOf } from '../middleware/auth';
import * as service from '../services/users.service';

export async function list(_req: Request, res: Response) {
  res.json(await service.list());
}

export async function update(req: Request, res: Response) {
  const id = service.asUserId(req.params.id);
  res.json(await service.update(actorOf(req), id, req.body ?? {}));
}

export async function remove(req: Request, res: Response) {
  await service.remove(actorOf(req), service.asUserId(req.params.id));
  res.json(null);
}
