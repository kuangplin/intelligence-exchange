import { ZodError } from "zod";
import type { Context } from "hono";
import type { ErrorCode, ViewerContext } from "@intelligence-exchange/shared";

export class ApiError extends Error {
  readonly status: 400 | 401 | 403 | 404 | 500;
  readonly code: ErrorCode;
  readonly details?: Record<string, string | number | boolean | null>;

  constructor(
    status: 400 | 401 | 403 | 404 | 500,
    code: ErrorCode,
    message: string,
    details?: Record<string, string | number | boolean | null>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function successResponse<T>(
  c: Context,
  viewer: ViewerContext,
  data: T,
  status: 200 | 201 = 200
) {
  return c.json(
    {
      ok: true as const,
      traceId: c.get("trace").traceId,
      viewer,
      data
    },
    { status }
  );
}

export function errorResponse(
  c: Context,
  status: 400 | 401 | 403 | 404 | 500,
  code: ErrorCode,
  message: string
) {
  return c.json(
    {
      ok: false as const,
      traceId: c.get("trace")?.traceId ?? "trace-unset",
      error: {
        code,
        message
      }
    },
    { status }
  );
}

export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new ApiError(400, "BAD_REQUEST", "Request validation failed.", {
      issues: error.issues.map((issue) => issue.path.join(".") || issue.message).join("; ")
    });
  }

  if (error instanceof Error) {
    return new ApiError(500, "INTERNAL_ERROR", error.message);
  }

  return new ApiError(500, "INTERNAL_ERROR", "Unexpected error.");
}
