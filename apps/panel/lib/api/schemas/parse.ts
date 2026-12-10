import type { z } from "zod"

function isStrictEnv(): boolean {
  const env = process.env.NODE_ENV
  return env === "test" || env === "development"
}

/**
 * Validate a backend response against a zod schema.
 *
 * - tests/dev: strict, throws on mismatch so contract drift is caught early.
 * - production: `safeParse`, logs the problem, and returns the RAW data
 *   (never throws, the UI keeps working on a best-effort basis).
 */
export function parseResponse<S extends z.ZodType>(
  schema: S,
  data: unknown,
  label: string
): z.infer<S> {
  const result = schema.safeParse(data)
  if (result.success) return result.data

  const message = `[api-contract] ${label}: response does not match schema — ${result.error.message}`
  if (isStrictEnv()) {
    throw new Error(message)
  }
  console.error(message)
  return data as z.infer<S>
}
