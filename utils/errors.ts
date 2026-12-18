/* ═══════════════════════════════════════════════════════════════
   STRUCTURED ERRORS
   Every failure the API can produce is one of these, so the error
   middleware can always emit the same JSON envelope:

     { error: { status, code, message, details? } }
   ═══════════════════════════════════════════════════════════════ */

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, message: string, code = 'error', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (message: string, details?: unknown) =>
  new ApiError(400, message, 'bad_request', details);

export const unauthorized = (message = 'Please sign in to continue.') =>
  new ApiError(401, message, 'unauthorized');

export const forbidden = (message = 'You do not have permission to do that.') =>
  new ApiError(403, message, 'forbidden');

export const notFound = (message = 'Not found.') => new ApiError(404, message, 'not_found');

/** Duplicate email, duplicate slug, duplicate reference. */
export const conflict = (message: string) => new ApiError(409, message, 'conflict');

export const unprocessable = (message: string, details?: unknown) =>
  new ApiError(422, message, 'unprocessable_entity', details);

/** Postgres surfaces a unique-violation as SQLSTATE 23505. */
export function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505';
}

/** Postgres foreign-key violation is SQLSTATE 23503. */
export function isForeignKeyViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === '23503';
}

/** Postgres CHECK-constraint violation is SQLSTATE 23514. */
export function isCheckViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === '23514';
}
