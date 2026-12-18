/* ═══════════════════════════════════════════════════════════════
   VALIDATION PRIMITIVES
   A small hand-rolled validator: the API has a fixed, known set of
   payloads and this keeps the dependency count at zero.

   These mirror the helpers the previous in-browser API used (clean,
   optional, EMAIL_RE, PASSWORD_RE) so the messages the UI already
   surfaces stay exactly the same.
   ═══════════════════════════════════════════════════════════════ */

import { badRequest } from './errors';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

/* At least 8 characters, one uppercase letter, one special symbol.
   Matches the rule enforced by the sign-up and password-reset screens. */
export const PASSWORD_RE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

export function isEmail(value: unknown): value is string {
  return typeof value === 'string' && EMAIL_RE.test(value.trim());
}

/** A required, trimmed, length-bounded string. */
export function clean(
  value: unknown,
  label: string,
  bounds: { min?: number; max?: number } = {},
): string {
  if (typeof value !== 'string') throw badRequest(`${label} is required.`);
  const text = value.trim();
  if (!text) throw badRequest(`${label} is required.`);
  if (bounds.min !== undefined && text.length < bounds.min) {
    throw badRequest(`${label} must be at least ${bounds.min} characters.`);
  }
  if (bounds.max !== undefined && text.length > bounds.max) {
    throw badRequest(`${label} must be ${bounds.max} characters or fewer.`);
  }
  return text;
}

/** An optional trimmed string: undefined / null / '' all become undefined. */
export function optional(value: unknown, max: number): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text) return undefined;
  return text.length > max ? text.slice(0, max) : text;
}

/** Same as optional but always yields a string, defaulting to ''. */
export function optionalOr(value: unknown, max: number, fallback = ''): string {
  return optional(value, max) ?? fallback;
}

export function asInt(value: unknown, label: string): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(parsed)) throw badRequest(`${label} must be a whole number.`);
  return parsed;
}

export function asId(value: unknown, label = 'Identifier'): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) throw badRequest(`${label} is invalid.`);
  return parsed;
}

export function asEnum<T extends string>(
  value: unknown,
  label: string,
  allowed: readonly T[],
): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw badRequest(`${label} must be one of: ${allowed.join(', ')}.`);
  }
  return value as T;
}

/** An array of trimmed, non-empty strings, bounded in length and count. */
export function asStringArray(value: unknown, maxItems: number, maxLength = 300): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw badRequest('Expected a list of values.');
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, maxItems)
    .map((item) => (item.length > maxLength ? item.slice(0, maxLength) : item));
}

/** An ISO date (YYYY-MM-DD). Rejects impossible dates such as 2026-02-31. */
export function asDate(value: unknown, label: string): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw badRequest(`${label} must be a valid date.`);
  const parsed = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text) {
    throw badRequest(`${label} must be a valid date.`);
  }
  return text;
}

export function asEmail(value: unknown, label = 'Email'): string {
  if (!isEmail(value)) throw badRequest(`Enter a valid ${label.toLowerCase()} address.`);
  return (value as string).trim().toLowerCase();
}

/** A boolean query flag: 'true'/'1'/'yes' are true, everything else false. */
export function asFlag(value: unknown): boolean {
  return value === true || value === 'true' || value === '1' || value === 'yes';
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}
