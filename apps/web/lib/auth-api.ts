import { getApiBaseUrl, getPanelUrl } from "@/lib/env"

export type AuthApiError = {
  status: number
  message: string
}

type TokenPayload = {
  access?: string
  refresh?: string
}

function pickString(record: Record<string, unknown>, key: string): string | null {
  const value = record[key]
  return typeof value === "string" && value.trim() ? value : null
}

async function postApi<T>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`
  let res: Response
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    })
  } catch {
    const err: AuthApiError = {
      status: 0,
      message: "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.",
    }
    throw err
  }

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

/** Set panel HttpOnly refresh + session flag after Django login. */
async function seedPanelSession(refresh: string): Promise<void> {
  try {
    await fetch(`${getPanelUrl()}/api/auth/session/seed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ refresh }),
    })
  } catch {
    // Access handoff still works; reload refresh may need re-login.
  }
}

function parseTokens(data: unknown): { access: string; refresh: string | null } {
  const record =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {}
  const access = pickString(record, "access")
  if (!access) {
    const err: AuthApiError = {
      status: 502,
      message: "پاسخ ورود فاقد access token است.",
    }
    throw err
  }
  return { access, refresh: pickString(record, "refresh") }
}

export async function loginRequest(email: string, password: string) {
  const data = await postApi<TokenPayload>("/auth/login/", {
    email,
    username: email,
    password,
  })
  const tokens = parseTokens(data)
  if (tokens.refresh) {
    await seedPanelSession(tokens.refresh)
  }
  return { access: tokens.access }
}

export async function registerRequest(input: {
  email: string
  password: string
  name?: string
}) {
  const username =
    input.email.includes("@") ? input.email.split("@")[0] : input.email
  const data = await postApi<TokenPayload & { created?: boolean }>(
    "/auth/register/",
    {
      email: input.email,
      username,
      password: input.password,
      name: input.name ?? "",
    }
  )

  const access = pickString(
    data && typeof data === "object" ? (data as Record<string, unknown>) : {},
    "access"
  )
  const refresh = pickString(
    data && typeof data === "object" ? (data as Record<string, unknown>) : {},
    "refresh"
  )

  if (access && refresh) {
    await seedPanelSession(refresh)
    return { access, created: true }
  }

  if (access) {
    return { access, created: true }
  }

  // Register without tokens → login then continue
  return loginRequest(input.email, input.password).then((result) => ({
    ...result,
    created: true,
  }))
}

/** Redirect to panel callback with access in hash only (never refresh). */
export function redirectToPanelWithAccess(access: string, next = "/") {
  const panel = getPanelUrl()
  const url = new URL(`${panel}/auth/callback`)
  // Assign hash via URL API so encoding of JWT characters stays correct.
  url.hash = new URLSearchParams({
    access,
    next: next.startsWith("/") ? next : "/",
  }).toString()
  window.location.assign(url.toString())
}
