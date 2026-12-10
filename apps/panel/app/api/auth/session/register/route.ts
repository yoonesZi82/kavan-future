import { AUTH_FIELD_MAP } from "@/lib/auth/auth-fields"
import { corsHeaders, optionsResponse } from "@/lib/auth/cors"
import { djangoFetch, errorPayload } from "@/lib/auth/django"
import { API } from "@/lib/api/endpoints"
import { normalizeIranPhone } from "@/lib/api/schemas/auth"

export async function OPTIONS(request: Request) {
  return optionsResponse(request)
}

/**
 * Contract §3: register is rate limited (5/min → HTTP 429) and does NOT return
 * tokens. The caller must log in afterwards (POST /api/auth/session/login).
 */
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

  const username = normalizeIranPhone(
    (typeof body.username === "string" && body.username) ||
      (typeof body.email === "string" && body.email) ||
      ""
  )
  const password = typeof body.password === "string" ? body.password : ""

  if (!username || !password) {
    return Response.json(
      { detail: "ایمیل/موبایل و رمز عبور الزامی است." },
      { status: 400, headers }
    )
  }

  const payload = {
    [AUTH_FIELD_MAP.credentials.username]: username,
    [AUTH_FIELD_MAP.credentials.password]: password,
  }

  let status: number
  let data: Awaited<ReturnType<typeof djangoFetch>>["data"]
  try {
    ;({ status, data } = await djangoFetch(API.auth.register, {
      method: "POST",
      body: JSON.stringify(payload),
    }))
  } catch {
    return Response.json(
      { detail: "سرویس احراز هویت در دسترس نیست." },
      { status: 502, headers }
    )
  }

  if (status === 429) {
    return Response.json(
      {
        detail:
          "تعداد درخواست‌ها بیش از حد مجاز است؛ یک دقیقه بعد دوباره تلاش کنید.",
      },
      { status: 429, headers }
    )
  }

  if (status >= 400) {
    return Response.json(errorPayload(data, "ثبت‌نام ناموفق بود."), {
      status,
      headers,
    })
  }

  // 201 `{ id, username, role }` — no tokens; caller logs in next.
  return Response.json({ created: true, ...data }, { status: 201, headers })
}
