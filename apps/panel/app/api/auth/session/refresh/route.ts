import { corsHeaders, optionsResponse } from "@/lib/auth/cors"
import {
  djangoFetch,
  errorPayload,
  pickAccess,
  pickRefresh,
} from "@/lib/auth/django"
import { REFRESH_COOKIE } from "@/lib/auth/cookie-names"
import {
  buildClearCookieHeaders,
  buildSetCookieHeaders,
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
  if (!refresh) {
    for (const cookie of buildClearCookieHeaders()) {
      headers.append("Set-Cookie", cookie)
    }
    return Response.json(
      { detail: "نشست منقضی شده است." },
      { status: 401, headers }
    )
  }

  // Cookie-first: still send body if Django expects JSON refresh until cookie-native.
  // TODO(backend): drop JSON body when Django reads HttpOnly cookie only.
  const { status, data } = await djangoFetch("/auth/refresh/", {
    method: "POST",
    body: JSON.stringify({ [AUTH_FIELD_MAP.tokens.refresh]: refresh }),
    headers: {
      Cookie: `${REFRESH_COOKIE}=${refresh}`,
    },
  })

  if (status >= 400) {
    for (const cookie of buildClearCookieHeaders()) {
      headers.append("Set-Cookie", cookie)
    }
    return Response.json(errorPayload(data, "تمدید نشست ناموفق بود."), {
      status,
      headers,
    })
  }

  const access = pickAccess(data)
  const rotated = pickRefresh(data)
  if (rotated) {
    for (const cookie of buildSetCookieHeaders(rotated)) {
      headers.append("Set-Cookie", cookie)
    }
  } else {
    // Keep existing refresh cookie alive
    for (const cookie of buildSetCookieHeaders(refresh)) {
      headers.append("Set-Cookie", cookie)
    }
  }

  if (!access) {
    return Response.json(
      { detail: "پاسخ refresh فاقد access است." },
      { status: 502, headers }
    )
  }

  return Response.json({ access }, { status: 200, headers })
}
