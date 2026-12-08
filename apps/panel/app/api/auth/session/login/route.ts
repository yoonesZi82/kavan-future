import { AUTH_FIELD_MAP } from "@/lib/auth/auth-fields"
import { corsHeaders, optionsResponse } from "@/lib/auth/cors"
import {
  djangoFetch,
  errorPayload,
  pickAccess,
  pickRefresh,
} from "@/lib/auth/django"
import {
  buildSetCookieHeaders,
} from "@/lib/auth/session-cookies"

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

  const identity =
    (typeof body.email === "string" && body.email) ||
    (typeof body.username === "string" && body.username) ||
    ""
  const password =
    typeof body.password === "string" ? body.password : ""

  if (!identity || !password) {
    return Response.json(
      { detail: "ایمیل/نام کاربری و رمز عبور الزامی است." },
      { status: 400, headers }
    )
  }

  // TODO(backend): confirm whether identity field is email or username
  const payload: Record<string, string> = {
    [AUTH_FIELD_MAP.login.password]: password,
    email: identity,
    username: identity,
  }
  payload[AUTH_FIELD_MAP.login.identity] = identity

  let status: number
  let data: Awaited<ReturnType<typeof djangoFetch>>["data"]
  try {
    ;({ status, data } = await djangoFetch("/auth/login/", {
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
      {
        detail:
          "پاسخ ورود فاقد access token است. فیلدها را با بک‌اند هماهنگ کنید.",
      },
      { status: 502, headers }
    )
  }

  // Never return refresh to the browser JS
  return Response.json({ access }, { status: 200, headers })
}
