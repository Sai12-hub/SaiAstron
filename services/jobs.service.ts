/* ═══════════════════════════════════════════════════════════════
   JOBS SERVICE — validation, audit trail, and the public/admin split.
   ═══════════════════════════════════════════════════════════════ */

import { tx } from '../database/pool';
import { recordAudit } from '../utils/audit';
import { badRequest, notFound } from '../utils/errors';
import { toJob } from '../utils/mappers';
import { asEnum, asStringArray, clean, optional } from '../utils/validation';
import type { Job } from '../types';
import * as repo from '../repositories/jobs.repository';

const STATUSES = ['Published', 'Draft'] as const;

type Actor = { actor: string; actorUserId: number | null };

/** Validate and normalise a job payload. Shared by create and update. */
function readInput(raw: Record<string, unknown>) {
  const title = clean(raw.title, 'Job title', { min: 3, max: 120 });
  const location = clean(raw.location, 'Location', { min: 2, max: 120 });
  const team = clean(raw.team, 'Department', { min: 2, max: 80 });
  const description = clean(raw.description, 'Description', { min: 10, max: 4000 });
  const type = clean(raw.type, 'Employment type', { min: 2, max: 40 });
  const status = asEnum(raw.status, 'Status', STATUSES);

  return {
    title,
    location,
    team,
    description,
    type,
    status,
    fullDescription: optional(raw.fullDescription, 20000),
    salary: optional(raw.salary, 200),
    experience: optional(raw.experience, 80),
    experienceLevel: optional(raw.experienceLevel, 40),
    workMode: optional(raw.workMode, 40),
    postedAt: optional(raw.postedAt, 40),
    image: optional(raw.image, 100000),
    whyMatters: optional(raw.whyMatters, 4000),
    hiringProcess: optional(raw.hiringProcess, 4000),
    skills: asStringArray(raw.skills, 30, 60),
    qualifications: asStringArray(raw.qualifications, 20, 120),
    responsibilities: asStringArray(raw.responsibilities, 20, 400),
    requirements: asStringArray(raw.requirements, 20, 400),
    benefits: asStringArray(raw.benefits, 20, 400),
  };
}

/* publishedOnly is decided by the caller's role: anonymous visitors only ever
   see open roles, while the admin panel sees drafts too. The public pages
   already filter on status client-side, so their output is unchanged. */
export async function list(options: { publishedOnly: boolean; search?: string }): Promise<Job[]> {
  const rows = await repo.listJobs(options);
  return rows.map(toJob);
}

export async function get(id: number, options: { publishedOnly: boolean }): Promise<Job> {
  const row = await repo.findJobById(id);
  if (!row) throw notFound('Job not found.');
  if (options.publishedOnly && row.status !== 'Published') throw notFound('Job not found.');
  return toJob(row);
}

export async function create(actor: Actor, raw: Record<string, unknown>): Promise<Job> {
  const input = readInput(raw);

  return tx(async (client) => {
    const row = await repo.insertJob(input);
    await recordAudit(
      {
        ...actor,
        action: `Created job "${input.title}"`,
        entityType: 'job',
        entityId: row.id as number,
      },
      client,
    );
    return toJob(row);
  });
}

export async function update(actor: Actor, id: number, raw: Record<string, unknown>): Promise<Job> {
  const input = readInput(raw);

  return tx(async (client) => {
    const existing = await repo.findJobById(id, client);
    if (!existing) throw notFound('Job not found.');

    const row = await repo.updateJob(id, {
      ...input,
      /* The admin editor has no full-description field, and readInput returns
         undefined for anything absent — without this, every edit would wipe
         the long description the job page renders. Preserve the stored value
         unless the caller explicitly sends one. */
      fullDescription:
        raw.fullDescription === undefined
          ? (existing.full_description ?? undefined)
          : input.fullDescription,
    });
    if (!row) throw notFound('Job not found.');

    /* A deleted job leaves applications behind (ON DELETE SET NULL); keep the
       human-readable title as a fallback so the admin list never shows a blank
       role. Live titles always win via the join. */
    await client.query(
      'UPDATE applications SET job_title_snapshot = $2, updated_at = now() WHERE job_id = $1',
      [id, row.title],
    );

    await recordAudit(
      { ...actor, action: `Updated job "${input.title}"`, entityType: 'job', entityId: id },
      client,
    );
    return toJob(row);
  });
}

export async function remove(actor: Actor, id: number): Promise<void> {
  await tx(async (client) => {
    const existing = await repo.findJobById(id, client);
    if (!existing) throw notFound('Job not found.');

    /* Applications are preserved: job_id becomes NULL and the snapshot keeps
       the role name. This matches the previous behaviour. */
    await client.query('DELETE FROM jobs WHERE id = $1', [id]);
    await recordAudit(
      {
        ...actor,
        action: `Deleted job "${existing.title as string}"`,
        entityType: 'job',
        entityId: id,
      },
      client,
    );
  });
}

export function assertEditableId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest('Job identifier is invalid.');
  return id;
}
