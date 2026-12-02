# Open Questions — Panel API / Auth

## Auth & cookies (blocking until confirmed with backend)

1. **Does Django set an HttpOnly refresh cookie today, or return `refresh` in JSON?**  
   Guide implies JSON access+refresh. Secure plan requires HttpOnly cookie and **no** refresh in JSON.  
   Temporary frontend bridge: panel BFF may map JSON `refresh` → HttpOnly `kf_refresh` until Django ships cookies. Marked `TODO(backend)`.

2. **Exact request/response field names** for:
   - `POST /auth/register/`
   - `POST /auth/login/`
   - `POST /auth/refresh/`
   - `POST /auth/logout/`
   - `GET /auth/me/` (especially subscription tier + admin role fields)

   Frontend uses a central `AUTH_FIELD_MAP` with likely defaults (`email`/`username`, `password`, `access`, `refresh`) — confirm and adjust.

3. **Cookie contract**: name, `Path`, `Domain`, `SameSite`, `Max-Age`, rotation on refresh, clear attributes on logout.

4. **CSRF**: If cookie-authenticated POSTs hit Django directly, which CSRF header/cookie pair is required? Prefer panel BFF to keep refresh first-party.

5. **CORS**: Allowlist for `http://localhost:3001` (web) and `http://localhost:3004` (panel) with `Access-Control-Allow-Credentials: true`. Never `*` with credentials. Production origins TBD.

6. **Approval for temporary BFF bridge** (JSON refresh → Set-Cookie on panel) until Django issues HttpOnly cookies natively.

## Portfolio / guide discrepancies

7. `phase2_sync` (API ref) vs `sync_2phase` (phase-1 UI) → frontend supports **both** via `readSyncStatus`.

8. `XAU_18K` (txn form) vs `K18_XAU` (holdings) → alias both in `asset-labels`.

9. `usd_irr_rate` (phase2) vs `usd_irr_rate_used` (phase1) → different contexts; do not merge names.

10. How / where to send `portfolio_id` on later requests — undocumented; isolated helper + TODO.

11. UPDATE/DELETE transaction endpoints — undocumented; keep `transaction.id` as key only.

12. Response shapes for market feeds, indicators, technical analysis, trade impact, admin lists/comments — undocumented; tighten after inspect scripts.

13. Subscription plan prices not in API — use placeholders on pricing UI.

14. Market inputs exact JSON shape — typed loosely until inspected.

## Security limitations (honest)

- Backend cookie issuance is **not verified** in this repo (no Django code here).
- Claiming “refresh is HttpOnly end-to-end” requires Django (or approved BFF bridge) to set the cookie; otherwise only the BFF bridge provides HttpOnly on the panel origin.
- `proxy.ts` uses a non-HttpOnly `kf_session` flag for optimistic redirects only — not a security boundary.
