import { getPanelUrl } from "@/lib/env"

export type AuthApiError = {
  status: number
  message: string
}

async function postSession<T>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  const res = await fetch(`${getPanelUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  })

  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    const record =
      data && typeof data === "object" ? (data as Record<string, unknown>) : {}
    const message =
      (typeof record.error === "string" && record.error) ||
      (typeof record.detail === "string" && record.detail) ||
      "درخواست ناموفق بود."
    const err: AuthApiError = { status: res.status, message }
    throw err
  }

  return data as T
}

export function loginRequest(email: string, password: string) {
  return postSession<{ access: string }>("/api/auth/session/login", {
    email,
    password,
  })
}

export function registerRequest(input: {
  email: string
  password: string
  name?: string
}) {
  return postSession<{ access?: string; created?: boolean }>(
    "/api/auth/session/register",
    input
  )
}

/** Redirect to panel callback with access in hash only (never refresh). */
export function redirectToPanelWithAccess(access: string, next = "/") {
  const panel = getPanelUrl()
  const url = new URL(`${panel}/auth/callback`)
  const hash = new URLSearchParams({ access, next })
  window.location.assign(`${url.toString()}#${hash.toString()}`)
}
