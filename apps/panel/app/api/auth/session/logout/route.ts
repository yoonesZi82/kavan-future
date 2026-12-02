import { corsHeaders, optionsResponse } from "@/lib/auth/cors"
import { djangoFetch } from "@/lib/auth/django"
import { REFRESH_COOKIE } from "@/lib/auth/cookie-names"
import {
  buildClearCookieHeaders,
  getRefreshCookie,
} from "@/lib/auth/session-cookies"
import { AUTH_FIELD_MAP } from "@/lib/auth/auth-fields"

export async function OPTIONS(request: Request) {
  return optionsResponse(request)
}

export async function POST(request: Request) {
  const headers = new Headers(corsHeaders(request))
  headers.set("Content-Type", "application/json")

  const refresh = await getRefreshCookie()
  const authHeader = request.headers.get("authorization")

  try {
    await djangoFetch("/auth/logout/", {
      method: "POST",
      body: JSON.stringify(
        refresh ? { [AUTH_FIELD_MAP.tokens.refresh]: refresh } : {}
      ),
      headers: {
        ...(authHeader ? { Authorization: authHeader } : {}),
        ...(refresh ? { Cookie: `${REFRESH_COOKIE}=${refresh}` } : {}),
      },
    })
  } catch {
    // Always clear local cookies even if upstream fails
  }

  for (const cookie of buildClearCookieHeaders()) {
    headers.append("Set-Cookie", cookie)
  }

  return Response.json({ ok: true }, { status: 200, headers })
}
