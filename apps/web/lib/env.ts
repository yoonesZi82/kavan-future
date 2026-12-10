function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "")
}

// NOTE: Next only inlines `process.env.NEXT_PUBLIC_X` for STATIC member access;
// callers pass the value explicitly (dynamic `process.env[name]` is undefined
// in the browser bundle).
function readPublic(
  name: string,
  value: string | undefined,
  fallback: string
): string {
  const raw = value?.trim()
  if (raw) return trimTrailingSlash(raw)
  if (process.env.NODE_ENV === "development") {
    console.warn(`[env] ${name} is unset; using fallback ${fallback}`)
  }
  return trimTrailingSlash(fallback)
}

/**
 * Normalize to a HOST-ONLY origin. Contract paths already start with `/api/`,
 * so a legacy trailing `/api` is stripped to avoid `/api/api/...`.
 */
export function normalizeApiBase(value: string): string {
  return trimTrailingSlash(value.trim()).replace(/\/api$/i, "")
}

/** Upstream Django API HOST (no `/api` suffix). */
export function getApiBaseUrl(): string {
  return normalizeApiBase(
    readPublic(
      "NEXT_PUBLIC_API_BASE_URL",
      process.env.NEXT_PUBLIC_API_BASE_URL,
      "http://127.0.0.1:8000"
    )
  )
}

export function getPanelUrl(): string {
  return readPublic(
    "NEXT_PUBLIC_PANEL_URL",
    process.env.NEXT_PUBLIC_PANEL_URL,
    "http://localhost:3004"
  )
}

export function getAppUrl(): string {
  return readPublic(
    "NEXT_PUBLIC_APP_URL",
    process.env.NEXT_PUBLIC_APP_URL,
    "http://localhost:3001"
  )
}
