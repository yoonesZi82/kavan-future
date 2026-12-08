import { AUTH_FIELD_MAP } from "@/lib/auth/auth-fields"
import { corsHeaders, optionsResponse } from "@/lib/auth/cors"
import {
  djangoFetch,
  errorPayload,
  pickAccess,
  pickRefresh,
} from "@/lib/auth/django"
import { buildSetCookieHeaders } from "@/lib/auth/session-cookies"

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

  const email = typeof body.email === "string" ? body.email : ""
  const password = typeof body.password === "string" ? body.password : ""
  const name = typeof body.name === "string" ? body.name : ""
  const username =
    typeof body.username === "string" && body.username
      ? body.username
      : email

  if (!email || !password) {
    return Response.json(
      { detail: "ایمیل و رمز عبور الزامی است." },
      { status: 400, headers }
    )
  }

  const payload = {
    [AUTH_FIELD_MAP.register.email]: email,
    [AUTH_FIELD_MAP.register.username]: username,
    [AUTH_FIELD_MAP.register.password]: password,
    [AUTH_FIELD_MAP.register.name]: name,
  }

  let status: number
  let data: Awaited<ReturnType<typeof djangoFetch>>["data"]
  try {
    ;({ status, data } = await djangoFetch("/auth/register/", {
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
    return Response.json(errorPayload(data, "ثبت‌نام ناموفق بود."), {
      status,
      headers,
    })
  }

  // If register returns tokens, establish session like login
  const access = pickAccess(data)
  const refresh = pickRefresh(data)
  if (refresh) {
    for (const cookie of buildSetCookieHeaders(refresh)) {
      headers.append("Set-Cookie", cookie)
    }
  }

  return Response.json(
    access ? { access, created: true } : { created: true, ...data },
    { status: status === 201 ? 201 : 200, headers }
  )
}
