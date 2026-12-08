import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { SESSION_FLAG_COOKIE } from "@/lib/auth/cookie-names"

const AUTH_GATE_ENABLED = true

const PUBLIC_PREFIXES = ["/auth/callback", "/api/auth/session"]

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
}

/**
 * Optimistic session gate. Not the sole security boundary —
 * API still requires Bearer + HttpOnly refresh.
 */
export function proxy(request: NextRequest): NextResponse {
  if (!AUTH_GATE_ENABLED) {
    return NextResponse.next()
  }

  const { pathname } = request.nextUrl

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next()
  }

  const session = request.cookies.get(SESSION_FLAG_COOKIE)?.value
  if (session === "1") {
    return NextResponse.next()
  }

  const webUrl =
    process.env.NEXT_PUBLIC_WEB_URL?.replace(/\/+$/, "") ??
    "http://localhost:3001"
  const next = `${pathname}${request.nextUrl.search}`
  const login = new URL(`${webUrl}/login`)
  login.searchParams.set("next", next)

  return NextResponse.redirect(login)
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
