# CORS & CSRF — Auth Cookie Setup

## Preferred architecture

Panel BFF (`/api/auth/session/*`) owns the HttpOnly refresh cookie on the **panel** origin. Browser calls to refresh/logout are first-party → simpler CSRF profile.

## Django (if called directly with credentials)

- `CORS_ALLOW_CREDENTIALS = True`
- `CORS_ALLOWED_ORIGINS` = exact list (`http://localhost:3001`, `http://localhost:3004`, prod web/panel URLs)
- Never `CORS_ALLOW_ALL_ORIGINS = True` with credentials
- Cookie: `HttpOnly`, `Secure` (prod), `SameSite=None` only if cross-site; prefer `Lax` with BFF
- Do not disable CSRF middleware; if session/CSRF cookies are used, send `X-CSRFToken`

## Panel BFF CORS (web → panel login)

- Reflect allowed `Origin` from web app only
- `Access-Control-Allow-Credentials: true`

## Validation checklist

- [ ] Login from web sets `kf_refresh` HttpOnly on panel
- [ ] Refresh after reload returns new access without JS refresh token
- [ ] Logout clears cookies
- [ ] Wildcard ACAO not used with credentials
