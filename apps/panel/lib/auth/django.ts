import { getApiBaseUrl } from "@/lib/env"
import { AUTH_FIELD_MAP } from "@/lib/auth/auth-fields"

export type DjangoJson = Record<string, unknown>

export async function djangoFetch(
  path: string,
  init: RequestInit = {}
): Promise<{ status: number; data: DjangoJson; setCookie: string[] }> {
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`
  const headers = new Headers(init.headers)
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json")
  }

  const res = await fetch(url, { ...init, headers })
  const setCookie =
    typeof res.headers.getSetCookie === "function"
      ? res.headers.getSetCookie()
      : []

  let data: DjangoJson = {}
  const text = await res.text()
  if (text) {
    try {
      data = JSON.parse(text) as DjangoJson
    } catch {
      data = { detail: text }
    }
  }

  return { status: res.status, data, setCookie }
}

export function pickAccess(data: DjangoJson): string | null {
  const key = AUTH_FIELD_MAP.tokens.access
  const value = data[key]
  return typeof value === "string" ? value : null
}

export function pickRefresh(data: DjangoJson): string | null {
  const key = AUTH_FIELD_MAP.tokens.refresh
  const value = data[key]
  return typeof value === "string" ? value : null
}

export function errorPayload(data: DjangoJson, fallback: string) {
  if (typeof data.error === "string") return { error: data.error }
  if (typeof data.detail === "string") return { detail: data.detail }
  if (data.detail !== undefined) return { detail: data.detail }
  if (data.error !== undefined) return { error: data.error }
  return { detail: fallback }
}
