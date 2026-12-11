import type { ActionResult, ApiError, ErrorCode } from "./types";

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail<T = null>(code: ErrorCode, message: string, field?: string): ActionResult<T> {
  const error: ApiError = field ? { code, message, field } : { code, message };
  return { ok: false, error };
}

type PgError = { code?: string; message?: string } | null | undefined;

// Turns a Supabase/Postgres error into an API error the frontend can act on.
export function fromPg<T = null>(err: PgError, fallback = "Something went wrong. Please try again."): ActionResult<T> {
  const code = err?.code ?? "";
  const msg = err?.message ?? "";

  if (code === "42501") return fail("FORBIDDEN", "You don't have permission to do that.");
  if (code === "23505") return fail("CONFLICT", "That has already been done.");
  if (code === "23514" || code === "22P02") return fail("VALIDATION", "Some of the details aren't valid.");
  if (code === "P0001") {
    // Messages raised on purpose by the database functions in supabase/schema.sql.
    if (/full/i.test(msg)) return fail("TEAM_FULL", "The team is already full.");
    if (/not found/i.test(msg)) return fail("NOT_FOUND", "That request no longer exists.");
    if (/already/i.test(msg)) return fail("CONFLICT", msg);
    if (/only/i.test(msg)) return fail("FORBIDDEN", msg);
    return fail("SERVER", msg || fallback);
  }
  return fail("SERVER", fallback);
}
