export type DataErrorCode =
  | "NOT_CONFIGURED"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "DATABASE_ERROR";

export type DataResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: {
        code: DataErrorCode;
        message: string;
      };
    };

export function okResult<T>(data: T): DataResult<T> {
  return { ok: true, data };
}

export function errorResult<T = never>(
  code: DataErrorCode,
  message: string
): DataResult<T> {
  return {
    ok: false,
    error: { code, message },
  };
}

/**
 * Sanitizes PostgREST / Supabase database errors so raw SQL or internal
 * schema details are never leaked to visitors.
 */
export function toSafeDatabaseError<T = never>(error: {
  code?: string;
  message?: string;
} | null): DataResult<T> {
  if (!error) {
    return errorResult("DATABASE_ERROR", "An unexpected database error occurred.");
  }

  if (error.code === "PGRST116") {
    return errorResult("NOT_FOUND", "Requested record was not found.");
  }

  if (error.code === "42501") {
    return errorResult("FORBIDDEN", "Permission denied for this operation.");
  }

  if (error.code === "23505" || error.code === "23514" || error.code === "23503") {
    return errorResult(
      "VALIDATION_ERROR",
      "The submitted record violates database constraints."
    );
  }

  return errorResult(
    "DATABASE_ERROR",
    "Database request could not be completed."
  );
}
