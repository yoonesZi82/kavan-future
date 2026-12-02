import { getWebUrl } from "@/lib/env"

/** Allow credentialed calls from the marketing web app to panel BFF. */
export function corsHeaders(request: Request): HeadersInit {
  const origin = request.headers.get("origin")
  const web = getWebUrl()
  const allow =
    origin && (origin === web || origin.startsWith("http://localhost:"))
      ? origin
      : web

  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    Vary: "Origin",
  }
}

export function optionsResponse(request: Request): Response {
  return new Response(null, { status: 204, headers: corsHeaders(request) })
}
