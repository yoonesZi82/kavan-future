function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "")
}

function readPublic(name: string, fallback: string): string {
  const raw = process.env[name]?.trim()
  if (raw) return trimTrailingSlash(raw)
  if (process.env.NODE_ENV === "development") {
    console.warn(`[env] ${name} is unset; using fallback ${fallback}`)
  }
  return trimTrailingSlash(fallback)
}

/** Upstream Django API base including `/api`. */
export function getApiBaseUrl(): string {
  return readPublic("NEXT_PUBLIC_API_BASE_URL", "http://127.0.0.1:8000/api")
}

export function getPanelUrl(): string {
  return readPublic("NEXT_PUBLIC_PANEL_URL", "http://localhost:3004")
}

export function getAppUrl(): string {
  return readPublic("NEXT_PUBLIC_APP_URL", "http://localhost:3001")
}
