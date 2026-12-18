/* ═══════════════════════════════════════════════════════════════
   JOBS CONTROLLER
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { actorOf } from '../middleware/auth';
import * as service from '../services/jobs.service';

/** Anonymous visitors only ever see Published roles; admins see drafts too. */
export async function list(req: Request, res: Response) {
  res.json(
    await service.list({
      publishedOnly: !req.admin,
      search: typeof req.query.q === 'string' ? req.query.q.trim() : undefined,
    }),
  );
}

export async function get(req: Request, res: Response) {
  res.json(
    await service.get(service.assertEditableId(req.params.id), { publishedOnly: !req.admin }),
  );
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await service.create(actorOf(req), req.body ?? {}));
}

export async function update(req: Request, res: Response) {
  const id = service.assertEditableId(req.params.id);
  res.json(await service.update(actorOf(req), id, req.body ?? {}));
}

export async function remove(req: Request, res: Response) {
  await service.remove(actorOf(req), service.assertEditableId(req.params.id));
  res.json(null);
}
