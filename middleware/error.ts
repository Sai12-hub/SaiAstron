/* ═══════════════════════════════════════════════════════════════
   ERROR HANDLING
   Every route is wrapped so a thrown error becomes exactly one JSON
   envelope. Database internals and stack traces never reach the client.
   ═══════════════════════════════════════════════════════════════ */

import type { NextFunction, Request, RequestHandler, Response } from 'express';
import {
  ApiError, isCheckViolation, isForeignKeyViolation, isUniqueViolation,
} from '../utils/errors';
import { env } from '../config/env';

/* Express 5 forwards rejected promises from async handlers, but wrapping
   explicitly makes that behaviour obvious and independent of the version. */
export function asyncHandler(handler: RequestHandler): RequestHandler {
  return (req, res, next) => {
    void Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({
    error: { status: 404, code: 'not_found', message: 'That endpoint does not exist.' },
  });
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  /* Deliberate API errors carry their own status, code and message. */
  if (error instanceof ApiError) {
    res.status(error.status).json({
      error: {
        status: error.status,
        code: error.code,
        message: error.message,
        ...(error.details === undefined ? {} : { details: error.details }),
      },
    });
    return;
  }

  /* Malformed JSON bodies are the client's fault, not a server crash.
     Express body-parser raises an entity.parse.failed error for this. */
  const parseError = error as { status?: unknown; body?: unknown };
  if (
    error instanceof SyntaxError &&
    'body' in parseError &&
    typeof parseError.status === 'number' &&
    parseError.status === 400
  ) {
    res.status(400).json({
      error: {
        status: 400,
        code: 'bad_request',
        message: 'The request body is not valid JSON.',
      },
    });
    return;
  }

  /* Translate PostgreSQL constraint violations into meaningful responses
     instead of leaking SQLSTATE codes and constraint names. */
  if (isUniqueViolation(error)) {
    res.status(409).json({
      error: {
        status: 409,
        code: 'conflict',
        message: 'That record already exists.',
      },
    });
    return;
  }

  if (isForeignKeyViolation(error)) {
    res.status(409).json({
      error: {
        status: 409,
        code: 'conflict',
        message: 'That record is referenced by other data and cannot be changed.',
      },
    });
    return;
  }

  if (isCheckViolation(error)) {
    res.status(422).json({
      error: {
        status: 422,
        code: 'unprocessable_entity',
        message: 'Some of the supplied values are not valid.',
      },
    });
    return;
  }

  console.error('[api] unhandled error:', error);
  res.status(500).json({
    error: {
      status: 500,
      code: 'server_error',
      /* Only reveal the underlying message outside production. */
      message: env.isProduction
        ? 'Something went wrong. Please try again.'
        : `Something went wrong: ${error instanceof Error ? error.message : String(error)}`,
    },
  });
}
