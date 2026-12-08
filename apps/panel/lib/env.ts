/**
 * Central env access for the panel. Feature code must not read process.env directly.
 */

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "")
}

function readPublic(name: string, fallback?: string): string {
  const raw = process.env[name]?.trim()
  if (raw) return trimTrailingSlash(raw)
  if (fallback !== undefined) {
    if (process.env.NODE_ENV === "development") {
      console.warn(`[env] ${name} is unset; using fallback ${fallback}`)
    }
    return trimTrailingSlash(fallback)
  }
  throw new Error(`[env] Missing required environment variable: ${name}`)
}

/** Upstream Django API base including `/api` (used by rewrites / BFF). */
export function getApiBaseUrl(): string {
  return readPublic("NEXT_PUBLIC_API_BASE_URL", "http://127.0.0.1:8000/api")
}

/**
 * Browser API base for portfolio /auth/me and feature calls.
 * Uses NEXT_PUBLIC_API_BASE_URL directly (e.g. http://127.0.0.1:8000/api).
 */
export function getBrowserApiBaseUrl(): string {
  return getApiBaseUrl()
}

/** Panel public origin. */
export function getAppUrl(): string {
  return readPublic("NEXT_PUBLIC_APP_URL", "http://localhost:3004")
}

/** Marketing / login app origin. */
export function getWebUrl(): string {
  return readPublic("NEXT_PUBLIC_WEB_URL", "http://localhost:3001")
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
