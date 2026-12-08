import { corsHeaders, optionsResponse } from "@/lib/auth/cors"
import { buildSetCookieHeaders } from "@/lib/auth/session-cookies"

export async function OPTIONS(request: Request) {
  return optionsResponse(request)
}

/**
 * After web logs in against Django directly, seed panel HttpOnly refresh
 * + session flag cookies without re-posting credentials.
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

  const refresh = typeof body.refresh === "string" ? body.refresh.trim() : ""
  if (!refresh) {
    return Response.json(
      { detail: "توکن refresh الزامی است." },
      { status: 400, headers }
    )
  }

  for (const cookie of buildSetCookieHeaders(refresh)) {
    headers.append("Set-Cookie", cookie)
  }

  return Response.json({ ok: true }, { status: 200, headers })
}
