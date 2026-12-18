/* ═══════════════════════════════════════════════════════════════
   APPLICATIONS CONTROLLER
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { actorOf } from '../middleware/auth';
import * as service from '../services/applications.service';

/** Public: the wizard submits here. */
export async function create(req: Request, res: Response) {
  res.status(201).json(await service.create(req.body ?? {}));
}

/** Public: the applicant looks up their own application by reference code. */
export async function statusByReference(req: Request, res: Response) {
  res.json(await service.findByReference(String(req.params.reference ?? '')));
}

export async function list(_req: Request, res: Response) {
  res.json(await service.list());
}

export async function get(req: Request, res: Response) {
  res.json(await service.get(service.asApplicationId(req.params.id)));
}

export async function history(req: Request, res: Response) {
  res.json(await service.history(service.asApplicationId(req.params.id)));
}

export async function updateStatus(req: Request, res: Response) {
  const id = service.asApplicationId(req.params.id);
  res.json(await service.updateStatus(actorOf(req), id, (req.body ?? {}).status));
}

export async function remove(req: Request, res: Response) {
  await service.remove(actorOf(req), service.asApplicationId(req.params.id));
  res.json(null);
}
