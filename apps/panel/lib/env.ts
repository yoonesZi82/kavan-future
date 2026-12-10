/**
 * Central env access for the panel. Feature code must not read process.env directly.
 */

import { normalizeApiBase } from "@/lib/api/base-url"

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "")
}

// NOTE: Next only inlines `process.env.NEXT_PUBLIC_X` for STATIC member access,
// so callers pass the value explicitly (dynamic `process.env[name]` is always
// undefined in the browser bundle).
function readPublic(
  name: string,
  value: string | undefined,
  fallback?: string
): string {
  const raw = value?.trim()
  if (raw) return trimTrailingSlash(raw)
  if (fallback !== undefined) {
    if (process.env.NODE_ENV === "development") {
      console.warn(`[env] ${name} is unset; using fallback ${fallback}`)
    }
    return trimTrailingSlash(fallback)
  }
  throw new Error(`[env] Missing required environment variable: ${name}`)
}

/**
 * Upstream Django API HOST (no `/api` suffix; contract paths in
 * `lib/api/endpoints.ts` already start with `/api/`). A legacy trailing
 * `/api` in the env value is stripped so `/api/api/` can never happen.
 */
export function getApiBaseUrl(): string {
  return normalizeApiBase(
    readPublic(
      "NEXT_PUBLIC_API_BASE_URL",
      process.env.NEXT_PUBLIC_API_BASE_URL,
      "http://127.0.0.1:8000"
    )
  )
}

/**
 * Browser API base for portfolio /auth/me and feature calls.
 * Host-only (e.g. http://127.0.0.1:8000).
 */
export function getBrowserApiBaseUrl(): string {
  return getApiBaseUrl()
}

/** Panel public origin. */
export function getAppUrl(): string {
  return readPublic(
    "NEXT_PUBLIC_APP_URL",
    process.env.NEXT_PUBLIC_APP_URL,
    "http://localhost:3004"
  )
}

/** Marketing / login app origin. */
export function getWebUrl(): string {
  return readPublic(
    "NEXT_PUBLIC_WEB_URL",
    process.env.NEXT_PUBLIC_WEB_URL,
    "http://localhost:3001"
  )
}

export function getLoginUrl(next?: string): string {
  const base = `${getWebUrl()}/login`
  if (!next) return base
  const url = new URL(base)
  url.searchParams.set("next", next)
  return url.toString()
}

export function isProd(): boolean {
  return process.env.NODE_ENV === "production"
}

/** When true, proxy + dashboard require login before entering the panel. */
export function isAuthCheckEnabled(): boolean {
  const raw = process.env.IS_CHECK_AUTH?.trim().toLowerCase()
  return raw === "true" || raw === "1"
}
