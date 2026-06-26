import { NextResponse } from 'next/server';
import { ZodError, type ZodSchema } from 'zod';

/** Standard JSON success response. */
export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/** Standard JSON error response. */
export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Parse + validate a request body against a Zod schema. */
export async function parse<T>(request: Request, schema: ZodSchema<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError('Invalid JSON body', 400);
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(firstZodMessage(result.error), 422);
  }
  return result.data;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

function firstZodMessage(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'Validation failed';
  const path = issue.path.join('.');
  return path ? `${path}: ${issue.message}` : issue.message;
}

/**
 * Wraps a route handler so thrown errors become clean JSON responses instead
 * of unhandled 500s. Keeps every handler small and free of try/catch noise.
 */
export function handler<Args extends unknown[]>(
  fn: (request: Request, ...args: Args) => Promise<Response>,
) {
  return async (request: Request, ...args: Args): Promise<Response> => {
    try {
      return await fn(request, ...args);
    } catch (err) {
      if (err instanceof ApiError) return fail(err.message, err.status);
      if (err instanceof ZodError) return fail(firstZodMessage(err), 422);
      const message = err instanceof Error ? err.message : 'Internal server error';
      console.error('[api] unhandled error:', err);
      return fail(message, 500);
    }
  };
}
