/* ═══════════════════════════════════════════════════════════════
   APPLICATIONS SERVICE
   Public submission + candidate status lookup + the admin pipeline.
   ═══════════════════════════════════════════════════════════════ */

import { tx } from '../database/pool';
import { recordAudit } from '../utils/audit';
import { badRequest, notFound } from '../utils/errors';
import { toApplication } from '../utils/mappers';
import { asEmail, asEnum, asStringArray, clean, optional } from '../utils/validation';
import type {
  Application, ApplicationStage, ApplicationStatus, ApplicationStatusHistoryEntry,
  TrackedApplication,
} from '../types';
import * as jobsRepo from '../repositories/jobs.repository';
import * as repo from '../repositories/applications.repository';

const STATUSES = ['New', 'Review', 'Shortlisted', 'Rejected'] as const;

/* Database status → the stage the candidate sees. Unchanged from the previous
   client-side tracker, so the status page reads identically. */
const STATUS_TO_STAGE: Record<ApplicationStatus, ApplicationStage> = {
  New: 'Applied',
  Review: 'Reviewed',
  Shortlisted: 'Processing',
  Rejected: 'Rejected',
};

type Actor = { actor: string; actorUserId: number | null };

export function asApplicationId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest('Application identifier is invalid.');
  return id;
}

/** The wizard sends first/middle/surname; older callers sent candidateName. */
function readCandidateName(raw: Record<string, unknown>): string {
  const first = optional(raw.firstName, 60);
  if (!first) return clean(raw.candidateName, 'Your name', { min: 2, max: 120 });
  return [first, optional(raw.middleName, 60), optional(raw.surname, 60) ?? optional(raw.lastName, 60)]
    .filter(Boolean)
    .join(' ')
    .trim();
}

/* ── Public submission ── */

export async function create(raw: Record<string, unknown>): Promise<Application> {
  const jobId = Number(raw.jobId);
  if (!Number.isInteger(jobId) || jobId < 1) throw badRequest('Choose the role you are applying for.');

  const job = await jobsRepo.findJobById(jobId);
  if (!job || job.status !== 'Published') throw notFound('That role is no longer open.');

  const candidateName = readCandidateName(raw);
  const email = asEmail(raw.email);
  const countryCode = (optional(raw.countryCode, 8) ?? '+91').replace(/[^\d+]/g, '');
  const phoneBody = clean(raw.phone, 'Phone number', { min: 6, max: 20 }).replace(/[^\d\s-]/g, '');
  const note = clean(raw.note, 'Note', { min: 3, max: 1000 });

  const links = (raw.links ?? {}) as Record<string, unknown>;
  const atsScore =
    typeof raw.atsScore === 'number' && raw.atsScore >= 0 && raw.atsScore <= 100
      ? Math.round(raw.atsScore)
      : undefined;

  const input = {
    jobId,
    jobTitleSnapshot: String(job.title),
    candidateName,
    email,
    phone: `${countryCode} ${phoneBody}`.trim(),
    note,
    resumeFile: optional(raw.resumeFile, 300) ?? '',
    city: optional(raw.city, 80),
    country: optional(raw.country, 80),
    addressLine1: optional(raw.addressLine1, 200),
    addressLine2: optional(raw.addressLine2, 200),
    education: optional(raw.education, 120),
    educationSub: optional(raw.educationSub, 60),
    workStyle: optional(raw.workStyle, 40),
    interest: optional(raw.interest, 500),
    whyFit: optional(raw.whyFit, 500),
    github: optional(links.github, 300),
    linkedin: optional(links.linkedin, 300),
    portfolio: optional(links.portfolio, 300),
    atsScore,
    atsVerdict: optional(raw.atsVerdict, 300),
    certifications: asStringArray(raw.certifications, 10, 160),
    referralCode: optional(raw.referralCode, 60),
  };

  const created = await tx(async (client) => {
    const row = await repo.insertApplication(input);
    /* The first pipeline entry, so the candidate timeline is never empty. */
    await repo.insertStatusHistory(
      { applicationId: Number(row.id), fromStatus: null, toStatus: 'New', changedBy: null },
      client,
    );
    await recordAudit(
      {
        actor: email,
        actorUserId: null,
        action: `Applied for "${String(job.title)}" (${String(row.reference)})`,
        entityType: 'application',
        entityId: row.id as number,
      },
      client,
    );
    return row;
  });

  return toApplication(created);
}

/* ── Candidate status lookup ──
   Returns ONLY the fields the applicant is allowed to see, keyed by the
   reference code they were given. Previously this page read the entire admin
   application list straight out of localStorage. */
export async function findByReference(reference: string): Promise<TrackedApplication> {
  const cleaned = clean(reference, 'Reference code', { min: 4, max: 60 }).toUpperCase();
  const row = await repo.findApplicationByReference(cleaned);
  if (!row) throw notFound('We could not find an application with that reference code.');

  const status = row.status as ApplicationStatus;
  const submitted = new Date(`${String(row.applied_on)}T00:00:00Z`).getTime();
  const latest = await repo.latestStatusChange(Number(row.id));

  return {
    reference: String(row.reference),
    jobId: row.job_id === null || row.job_id === undefined ? null : Number(row.job_id),
    jobTitle: String(row.job_title),
    candidateName: String(row.candidate_name),
    email: String(row.email),
    phone: String(row.phone),
    stage: STATUS_TO_STAGE[status] ?? 'Applied',
    submittedAt: submitted,
    statusUpdatedAt: latest ? latest.getTime() : submitted,
  };
}

/* ── Admin operations ── */

export async function list(): Promise<Application[]> {
  const rows = await repo.listApplications();
  return rows.map(toApplication);
}

export async function get(id: number): Promise<Application> {
  const row = await repo.findApplicationById(id);
  if (!row) throw notFound('Application not found.');
  return toApplication(row);
}

export async function history(id: number): Promise<ApplicationStatusHistoryEntry[]> {
  const rows = await repo.listStatusHistory(id);
  return rows.map((row) => ({
    id: Number(row.id),
    fromStatus: (row.from_status as string | null) ?? null,
    toStatus: String(row.to_status),
    changedAt:
      row.changed_at instanceof Date ? row.changed_at.toISOString() : String(row.changed_at),
  }));
}

export async function updateStatus(
  actor: Actor,
  id: number,
  rawStatus: unknown,
): Promise<Application> {
  const status = asEnum(rawStatus, 'Status', STATUSES);

  const updated = await tx(async (client) => {
    const existing = await repo.findApplicationById(id, client);
    if (!existing) throw notFound('Application not found.');

    const fromStatus = String(existing.status);
    await repo.updateApplicationStatus(id, status, client);

    /* Only real transitions are recorded, so the history stays meaningful. */
    if (fromStatus !== status) {
      await repo.insertStatusHistory(
        { applicationId: id, fromStatus, toStatus: status, changedBy: actor.actorUserId },
        client,
      );
      await recordAudit(
        {
          ...actor,
          action: `Moved application #${id} to ${status}`,
          entityType: 'application',
          entityId: id,
        },
        client,
      );
    }

    const fresh = await repo.findApplicationById(id, client);
    if (!fresh) throw notFound('Application not found.');
    return fresh;
  });

  return toApplication(updated);
}

export async function remove(actor: Actor, id: number): Promise<void> {
  await tx(async (client) => {
    const existing = await repo.findApplicationById(id, client);
    if (!existing) throw notFound('Application not found.');
    await client.query('DELETE FROM applications WHERE id = $1', [id]);
    await recordAudit(
      {
        ...actor,
        action: `Deleted application #${id}`,
        entityType: 'application',
        entityId: id,
      },
      client,
    );
  });
}
