import { NextResponse } from 'next/server';
import { ZodIssue, ZodSchema } from 'zod';
import { ValidationError, handleApiError } from './errors';
export { handleApiError };

function formatZodIssues(issues: ZodIssue[], fallback: string): string {
  if (!issues.length) return fallback;
  return issues
    .slice(0, 2)
    .map((issue) => {
      const rawField = issue.path.length > 0 ? String(issue.path[issue.path.length - 1]) : '';
      const label = rawField
        ? rawField.charAt(0).toUpperCase() + rawField.slice(1).replace(/([A-Z])/g, ' $1')
        : '';
      if (!label || issue.message.toLowerCase().includes(rawField.toLowerCase())) {
        return issue.message;
      }
      return `${label}: ${issue.message}`;
    })
    .join('. ');
}

export function successResponse<T>(data: T, statusOrMessage: number | string = 200, maybeStatus = 200) {
  let status = 200;
  let message: string | undefined;

  if (typeof statusOrMessage === 'number') {
    status = statusOrMessage;
  } else if (typeof statusOrMessage === 'string') {
    message = statusOrMessage;
    status = maybeStatus;
  }

  return NextResponse.json({ success: true, ...(message ? { message } : {}), data }, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function paginatedResponse<T>(data: T[], total: number, page: number, limit: number) {
  return NextResponse.json({
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export function parseSearchParams(searchParams: URLSearchParams, schema: ZodSchema) {
  const params = Object.fromEntries(searchParams.entries());
  const result = schema.safeParse(params);
  if (!result.success) {
    throw new ValidationError(
      formatZodIssues(result.error.errors, 'Invalid query parameters'),
      result.error.errors
    );
  }
  return result.data;
}

export async function parseBody<T>(request: Request, schema: ZodSchema<T>): Promise<T> {
  try {
    const body = await request.json();
    const result = schema.safeParse(body);
    if (!result.success) {
      throw new ValidationError(
        formatZodIssues(result.error.errors, 'Invalid request body'),
        result.error.errors
      );
    }
    return result.data;
  } catch (err: any) {
    if (err instanceof ValidationError) throw err;
    throw new ValidationError('Malformed JSON body');
  }
}
