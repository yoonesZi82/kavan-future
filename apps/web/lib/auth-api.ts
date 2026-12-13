import { getApiBaseUrl, getPanelUrl } from "@/lib/env"
import { API } from "@/lib/api/endpoints"
import {
  loginBodySchema,
  loginResponseSchema,
  normalizeIranPhone,
  parseCredentials,
  registerNamesSchema,
} from "@/lib/auth-schemas"
import { safePanelNextPath } from "@/lib/safe-next-path"

export type AuthApiError = {
  status: number
  message: string
}

/** HTTP 429 — register is limited to 5 requests/minute. */
export const RATE_LIMIT_MESSAGE =
  "تعداد درخواست‌ها بیش از حد مجاز است؛ یک دقیقه بعد دوباره تلاش کنید."

/** Panel BFF (same app family, different origin) — not the Django backend. */
const PANEL_SEED_PATH = "/api/auth/session/seed"

async function postApi<T>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  // Base is host-only; `path` already starts with `/api/` (see lib/api/endpoints.ts).
  const url = `${getApiBaseUrl()}${path}`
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
      res.status === 429
        ? RATE_LIMIT_MESSAGE
        : (typeof record.error === "string" && record.error) ||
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
    await fetch(`${getPanelUrl()}${PANEL_SEED_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ refresh }),
    })
  } catch {
    // Access handoff still works; reload refresh may need re-login.
  }
}

function validationError(message: string): AuthApiError {
  return { status: 400, message }
}

/** Contract §3: request `{ username, password }` → `{ refresh, access, user }`. */
export async function loginRequest(username: string, password: string) {
  // TODO(backend): login is intentionally lenient (non-empty only) so legacy /
  // superuser accounts whose username is neither an email nor a +98 phone can
  // still sign in. Strict email/phone + min-6 rules apply to REGISTER only.
  const body = loginBodySchema.safeParse({
    username: normalizeIranPhone(username),
    password,
  })
  if (!body.success) {
    throw validationError(body.error.issues[0]?.message ?? "ورودی نامعتبر است.")
  }

  const data = await postApi<unknown>(API.auth.login, body.data)
  const tokens = loginResponseSchema.safeParse(data)
  if (!tokens.success) {
    const err: AuthApiError = {
      status: 502,
      message: "پاسخ ورود فاقد access token است.",
    }
    throw err
  }

  if (tokens.data.refresh) {
    await seedPanelSession(tokens.data.refresh)
  }
  return { access: tokens.data.access, user: tokens.data.user ?? null }
}

/**
 * Contract §3: register returns `{ id, username, role }` and NO tokens,
 * so we always log in right after (handled by the caller / here).
 */
export async function registerRequest(input: {
  firstName: string
  lastName: string
  username: string
  password: string
}) {
  const names = registerNamesSchema.safeParse({
    first_name: input.firstName,
    last_name: input.lastName,
  })
  if (!names.success) {
    throw validationError(names.error.issues[0]?.message ?? "ورودی نامعتبر است.")
  }

  const parsed = parseCredentials(input)
  if (!parsed.ok) throw validationError(parsed.message)

  // Body: { username, password, first_name, last_name }
  await postApi<unknown>(API.auth.register, { ...parsed.data, ...names.data })
  return loginRequest(parsed.data.username, parsed.data.password)
}

/** Redirect to panel callback with access in hash only (never refresh). */
export function redirectToPanelWithAccess(access: string, next = "/") {
  const panel = getPanelUrl()
  const url = new URL(`${panel}/auth/callback`)
  // Assign hash via URL API so encoding of JWT characters stays correct.
  url.hash = new URLSearchParams({
    access,
    next: safePanelNextPath(next),
  }).toString()
  window.location.assign(url.toString())
}
