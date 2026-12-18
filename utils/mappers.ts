/* ═══════════════════════════════════════════════════════════════
   ROW MAPPERS — snake_case database rows → domain types.

   Kept in one place so the column names exist in exactly one spot per
   entity. `date` columns already arrive as 'YYYY-MM-DD' strings (the
   pool overrides the DATE parser); `timestamptz` arrives as a JS Date
   and is normalised to an ISO string here.
   ═══════════════════════════════════════════════════════════════ */

import type {
  Activity, ActivityCategoryRecord, Application, AuthUser, ContactMessage, Job,
  LogEntry, Subscriber, UserAccount,
} from '../types';

const iso = (value: unknown): string =>
  value instanceof Date ? value.toISOString() : typeof value === 'string' ? value : new Date().toISOString();

const nullable = (value: unknown): string | undefined =>
  value === null || value === undefined ? undefined : String(value);

const textArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((item) => String(item)) : [];

/* ── Users ── */

export type UserRow = {
  id: number | string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  username: string;
  email: string;
  role: string;
  status: string;
  joined_on: string;
};

export function toUserAccount(row: UserRow): UserAccount {
  return {
    id: Number(row.id),
    firstName: row.first_name,
    middleName: nullable(row.middle_name) ?? null,
    lastName: row.last_name,
    username: row.username,
    email: row.email,
    role: row.role as UserAccount['role'],
    status: row.status as UserAccount['status'],
    joinedOn: row.joined_on,
  };
}

export function toAuthUser(row: UserRow): AuthUser {
  return {
    id: Number(row.id),
    username: row.username,
    email: row.email,
    role: row.role as AuthUser['role'],
  };
}

/* ── Jobs ── */

export type JobRow = Record<string, unknown>;

export function toJob(row: JobRow): Job {
  return {
    id: Number(row.id),
    title: String(row.title),
    location: String(row.location),
    type: String(row.type),
    team: String(row.team),
    description: String(row.description),
    fullDescription: nullable(row.full_description),
    salary: nullable(row.salary),
    experience: nullable(row.experience),
    experienceLevel: nullable(row.experience_level),
    qualifications: textArray(row.qualifications),
    workMode: nullable(row.work_mode),
    postedAt: nullable(row.posted_at),
    status: row.status as Job['status'],
    responsibilities: textArray(row.responsibilities),
    requirements: textArray(row.requirements),
    benefits: textArray(row.benefits),
    skills: textArray(row.skills),
    whyMatters: nullable(row.why_matters),
    hiringProcess: nullable(row.hiring_process),
    image: nullable(row.image),
  };
}

/* ── Activities ── */

export type ActivityRow = Record<string, unknown>;

export function toActivity(row: ActivityRow): Activity {
  return {
    id: Number(row.id),
    title: String(row.title),
    description: String(row.description),
    date: String(row.activity_date),
    location: String(row.location),
    imageName: String(row.image_name),
    status: row.status as Activity['status'],
    category: String(row.category_name ?? row.category ?? ''),
  };
}

export function toActivityCategory(row: Record<string, unknown>): ActivityCategoryRecord {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    sortOrder: Number(row.sort_order),
  };
}

/* ── Applications ── */

export type ApplicationRow = Record<string, unknown>;

export function toApplication(row: ApplicationRow): Application {
  const links = {
    github: nullable(row.github_url),
    linkedin: nullable(row.linkedin_url),
    portfolio: nullable(row.portfolio_url),
  };
  const hasLinks = Boolean(links.github || links.linkedin || links.portfolio);

  return {
    id: Number(row.id),
    candidateName: String(row.candidate_name),
    email: String(row.email),
    phone: String(row.phone),
    jobTitle: String(row.job_title ?? ''),
    jobId: row.job_id === null || row.job_id === undefined ? null : Number(row.job_id),
    appliedOn: String(row.applied_on),
    status: row.status as Application['status'],
    resumeFile: String(row.resume_file),
    note: String(row.note ?? ''),
    city: nullable(row.city),
    country: nullable(row.country),
    addressLine1: nullable(row.address_line1),
    addressLine2: nullable(row.address_line2),
    education: nullable(row.education),
    educationSub: nullable(row.education_sub),
    workStyle: nullable(row.work_style),
    interest: nullable(row.interest),
    whyFit: nullable(row.why_fit),
    links: hasLinks ? links : undefined,
    atsScore: row.ats_score === null || row.ats_score === undefined ? undefined : Number(row.ats_score),
    atsVerdict: nullable(row.ats_verdict),
    certifications: textArray(row.certifications),
    reference: nullable(row.reference),
    referralCode: nullable(row.referral_code),
  };
}

/* ── Contact messages ── */

export function toContactMessage(row: Record<string, unknown>): ContactMessage {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone ?? ''),
    subject: String(row.subject),
    message: String(row.message),
    receivedOn: String(row.received_on),
    status: row.status as ContactMessage['status'],
    source: row.source as ContactMessage['source'],
    company: nullable(row.company),
    reply: nullable(row.reply),
    repliedOn: nullable(row.replied_on),
  };
}

/* ── Subscribers & log ── */

export function toSubscriber(row: Record<string, unknown>): Subscriber {
  return {
    id: Number(row.id),
    email: String(row.email),
    subscribedOn: String(row.subscribed_on),
  };
}

export function toLogEntry(row: Record<string, unknown>): LogEntry {
  return {
    id: Number(row.id),
    at: iso(row.created_at),
    actor: String(row.actor),
    action: String(row.action),
  };
}
