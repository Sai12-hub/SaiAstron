/* ═══════════════════════════════════════════════════════════════
   MESSAGES CONTROLLER
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { actorOf } from '../middleware/auth';
import * as service from '../services/messages.service';

export async function create(req: Request, res: Response) {
  const created = await service.create(req.body ?? {});
  /* A honeypot hit returns null; answer with the same success shape either
     way so a bot cannot tell it was filtered. */
  res.status(201).json(created);
}

export async function list(_req: Request, res: Response) {
  res.json(await service.list());
}

export async function get(req: Request, res: Response) {
  res.json(await service.get(service.asMessageId(req.params.id)));
}

export async function markRead(req: Request, res: Response) {
  const id = service.asMessageId(req.params.id);
  res.json(await service.markRead(actorOf(req), id));
}

export async function reply(req: Request, res: Response) {
  const id = service.asMessageId(req.params.id);
  res.json(await service.reply(actorOf(req), id, (req.body ?? {}).reply));
}

export async function remove(req: Request, res: Response) {
  await service.remove(actorOf(req), service.asMessageId(req.params.id));
  res.json(null);
}

export async function unread(_req: Request, res: Response) {
  res.json({ unread: await service.unreadCount() });
}
