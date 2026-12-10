import { AUTH_FIELD_MAP } from "@/lib/auth/auth-fields"
import { corsHeaders, optionsResponse } from "@/lib/auth/cors"
import {
  djangoFetch,
  errorPayload,
  pickAccess,
  pickRefresh,
} from "@/lib/auth/django"
import { buildSetCookieHeaders } from "@/lib/auth/session-cookies"
import { API } from "@/lib/api/endpoints"
import { authUserSchema, normalizeIranPhone } from "@/lib/api/schemas/auth"

export async function OPTIONS(request: Request) {
  return optionsResponse(request)
}

export async function POST(request: Request) {
  const headers = new Headers(corsHeaders(request))
  headers.set("Content-Type", "application/json")

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return Response.json(
      { detail: "بدنه درخواست نامعتبر است." },
      { status: 400, headers }
    )
  }

  // Contract: `{ username, password }`. `email` is accepted from older callers.
  const identity = normalizeIranPhone(
    (typeof body.username === "string" && body.username) ||
      (typeof body.email === "string" && body.email) ||
      ""
  )
  const password = typeof body.password === "string" ? body.password : ""

  if (!identity || !password) {
    return Response.json(
      { detail: "ایمیل/نام کاربری و رمز عبور الزامی است." },
      { status: 400, headers }
    )
  }

  const payload = {
    [AUTH_FIELD_MAP.credentials.username]: identity,
    [AUTH_FIELD_MAP.credentials.password]: password,
  }

  let status: number
  let data: Awaited<ReturnType<typeof djangoFetch>>["data"]
  try {
    ;({ status, data } = await djangoFetch(API.auth.login, {
      method: "POST",
      body: JSON.stringify(payload),
    }))
  } catch {
    return Response.json(
      { detail: "سرویس احراز هویت در دسترس نیست." },
      { status: 502, headers }
    )
  }

  if (status >= 400) {
    return Response.json(errorPayload(data, "ورود ناموفق بود."), {
      status,
      headers,
    })
  }

  const access = pickAccess(data)
  const refresh = pickRefresh(data)

  // TODO(backend): prefer native HttpOnly Set-Cookie from Django.
  // Temporary bridge: map JSON refresh → panel HttpOnly cookie.
  if (refresh) {
    for (const cookie of buildSetCookieHeaders(refresh)) {
      headers.append("Set-Cookie", cookie)
    }
  }

  if (!access) {
    return Response.json(
      { detail: "پاسخ ورود فاقد access token است." },
      { status: 502, headers }
    )
  }

  // Contract: `user { id, username, role }` — safeParse, never fail login on it.
  const user = authUserSchema.safeParse(data.user)

  // Never return refresh to the browser JS
  return Response.json(
    user.success ? { access, user: user.data } : { access },
    { status: 200, headers }
  )
}
