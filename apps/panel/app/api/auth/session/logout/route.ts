import { corsHeaders, optionsResponse } from "@/lib/auth/cors"
import { djangoFetch } from "@/lib/auth/django"
import { REFRESH_COOKIE } from "@/lib/auth/cookie-names"
import {
  buildClearCookieHeaders,
  getRefreshCookie,
} from "@/lib/auth/session-cookies"
import { API } from "@/lib/api/endpoints"

export async function OPTIONS(request: Request) {
  return optionsResponse(request)
}

export async function POST(request: Request) {
  const headers = new Headers(corsHeaders(request))
  headers.set("Content-Type", "application/json")

  const refresh = await getRefreshCookie()
  const authHeader = request.headers.get("authorization")

  try {
    // Contract §3: body `{}`. TODO(backend G6): how is the refresh token invalidated?
    await djangoFetch(API.auth.logout, {
      method: "POST",
      body: JSON.stringify({}),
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
