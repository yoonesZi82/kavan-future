import { cookies } from "next/headers"
import { isProd } from "@/lib/env"
import { REFRESH_COOKIE, SESSION_FLAG_COOKIE } from "@/lib/auth/cookie-names"

const REFRESH_PATH = "/api/auth"

function baseCookieOptions() {
  return {
    httpOnly: true as const,
    secure: isProd(),
    sameSite: "lax" as const,
    path: REFRESH_PATH,
  }
}

function flagCookieOptions() {
  return {
    httpOnly: false as const,
    secure: isProd(),
    sameSite: "lax" as const,
    path: "/",
  }
}

export async function setSessionCookies(refreshToken: string): Promise<void> {
  const jar = await cookies()
  jar.set(REFRESH_COOKIE, refreshToken, {
    ...baseCookieOptions(),
    maxAge: 60 * 60 * 24 * 14,
  })
  jar.set(SESSION_FLAG_COOKIE, "1", {
    ...flagCookieOptions(),
    maxAge: 60 * 60 * 24 * 14,
  })
}

export async function clearSessionCookies(): Promise<void> {
  const jar = await cookies()
  jar.set(REFRESH_COOKIE, "", { ...baseCookieOptions(), maxAge: 0 })
  jar.set(SESSION_FLAG_COOKIE, "", { ...flagCookieOptions(), maxAge: 0 })
}

export async function getRefreshCookie(): Promise<string | null> {
  const jar = await cookies()
  return jar.get(REFRESH_COOKIE)?.value ?? null
}

/** Build Set-Cookie header strings for Route Handler responses (cross-origin BFF). */
export function buildSetCookieHeaders(refreshToken: string): string[] {
  const secure = isProd() ? "; Secure" : ""
  const maxAge = 60 * 60 * 24 * 14
  return [
    `${REFRESH_COOKIE}=${encodeURIComponent(refreshToken)}; Path=${REFRESH_PATH}; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`,
    `${SESSION_FLAG_COOKIE}=1; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`,
  ]
}

export function buildClearCookieHeaders(): string[] {
  const secure = isProd() ? "; Secure" : ""
  return [
    `${REFRESH_COOKIE}=; Path=${REFRESH_PATH}; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    `${SESSION_FLAG_COOKIE}=; Path=/; SameSite=Lax; Max-Age=0${secure}`,
  ]
}
