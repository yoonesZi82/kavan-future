/** HttpOnly refresh cookie on the panel origin (BFF-managed). */
export const REFRESH_COOKIE = "kf_refresh"

/**
 * Non-sensitive session flag for proxy.ts optimistic redirects.
 * Not a security boundary — real auth is Bearer + HttpOnly refresh.
 */
export const SESSION_FLAG_COOKIE = "kf_session"
