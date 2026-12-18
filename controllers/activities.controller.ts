/* ═══════════════════════════════════════════════════════════════
   ACTIVITIES CONTROLLER
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { actorOf } from '../middleware/auth';
import * as service from '../services/activities.service';

/* ── Activities ── */

export async function list(req: Request, res: Response) {
  res.json(
    await service.list({
      publishedOnly: !req.admin,
      search: typeof req.query.q === 'string' ? req.query.q.trim() : undefined,
    }),
  );
}

export async function get(req: Request, res: Response) {
  res.json(await service.get(service.asActivityId(req.params.id)));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await service.save(actorOf(req), req.body ?? {}));
}

export async function update(req: Request, res: Response) {
  const id = service.asActivityId(req.params.id);
  res.json(await service.save(actorOf(req), req.body ?? {}, id));
}

export async function remove(req: Request, res: Response) {
  await service.remove(actorOf(req), service.asActivityId(req.params.id));
  res.json(null);
}

/* ── Categories ── */

export async function listCategories(_req: Request, res: Response) {
  res.json(await service.listCategories());
}

export async function createCategory(req: Request, res: Response) {
  res.status(201).json(await service.createCategory(actorOf(req), req.body ?? {}));
}

export async function updateCategory(req: Request, res: Response) {
  const id = service.asCategoryId(req.params.id);
  res.json(await service.updateCategory(actorOf(req), id, req.body ?? {}));
}

export async function removeCategory(req: Request, res: Response) {
  await service.removeCategory(actorOf(req), service.asCategoryId(req.params.id));
  res.json(null);
}
