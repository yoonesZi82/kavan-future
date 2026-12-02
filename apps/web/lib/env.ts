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

export function getPanelUrl(): string {
  return readPublic("NEXT_PUBLIC_PANEL_URL", "http://localhost:3004")
}

export function getAppUrl(): string {
  return readPublic("NEXT_PUBLIC_APP_URL", "http://localhost:3001")
}
