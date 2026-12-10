/**
 * Same-origin panel BFF routes (NOT the Django backend — see endpoints.ts).
 */
export const SESSION_API = {
  login: "/api/auth/session/login",
  register: "/api/auth/session/register",
  refresh: "/api/auth/session/refresh",
  logout: "/api/auth/session/logout",
  seed: "/api/auth/session/seed",
} as const

/** Prefix gate used by proxy.ts (public, no session flag required). */
export const SESSION_API_PREFIX = "/api/auth/session"
