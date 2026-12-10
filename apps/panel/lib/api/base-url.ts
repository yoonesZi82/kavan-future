/**
 * Normalize NEXT_PUBLIC_API_BASE_URL to a HOST-ONLY origin.
 * Contract paths already start with `/api/`, so a base that ends with `/api`
 * (old env value) would produce `/api/api/...`. Strip it defensively.
 */
export function normalizeApiBase(value: string): string {
  return value.trim().replace(/\/+$/, "").replace(/\/api$/i, "").replace(/\/+$/, "")
}

/** Join a host-only base with a contract path (`/api/...`). */
export function joinApiUrl(base: string, path: string): string {
  const host = normalizeApiBase(base)
  return `${host}${path.startsWith("/") ? path : `/${path}`}`
}
