// lib/api-response.ts
// Standardised response wrappers — all endpoints use these.
// Contract: { data, meta? } | { error }

import { NextResponse } from 'next/server';
import type { ApiError, ApiResponse, PaginationMeta } from '@repo/types';

export function success<T>(
  data: T,
  meta?: PaginationMeta | Record<string, unknown>,
  status = 200,
) {
  const body: ApiResponse<T> = { data, ...(meta ? { meta: meta as PaginationMeta } : {}) };
  return NextResponse.json(body, { status });
}

export function apiError(
  code: string,
  message: string,
  status: number,
  details?: unknown,
) {
  const error: ApiError = { code, message, ...(details !== undefined ? { details } : {}) };
  return NextResponse.json({ error }, { status });
}

// ── Named error factories ─────────────────────────────────────────────────────

export const Errors = {
  notFound: (resource = 'Resource') =>
    apiError('NOT_FOUND', `${resource} not found`, 404),

  unauthorized: () =>
    apiError('UNAUTHORIZED', 'Authentication required', 401),

  forbidden: () =>
    apiError('FORBIDDEN', 'You do not have permission to perform this action', 403),

  conflict: (message = 'Resource already exists') =>
    apiError('CONFLICT', message, 409),

  validation: (details: unknown) =>
    apiError('VALIDATION_ERROR', 'Validation failed', 400, details),

  unprocessable: (message: string) =>
    apiError('UNPROCESSABLE', message, 422),

  rateLimited: () =>
    apiError('RATE_LIMITED', 'Too many requests — please slow down', 429),

  internal: (err?: unknown) => {
    if (process.env.NODE_ENV !== 'production' && err) {
      console.error('[InternalError]', err);
    }
    return apiError('INTERNAL_ERROR', 'An unexpected error occurred', 500);
  },
} as const;