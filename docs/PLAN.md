# Panel API Integration Plan

Status: **Wave 1 in progress** (Auth + سبد من). Secure cookie auth supersedes the Persian guide’s `localStorage` refresh storage.

## Architecture summary

### Apps

| App | Role |
| --- | --- |
| `apps/web` | Marketing + **login/register UI** only |
| `apps/panel` | Authenticated dashboard; owns HttpOnly refresh cookie via BFF |

### Folders (panel)

```
apps/panel/
  lib/api/          client, token-store, errors, query-keys, query-client helpers
  lib/env.ts
  lib/format.ts, colors.ts, asset-labels.ts
  features/auth/    AuthProvider, api, hooks, UserMenu
  features/my-portfolio/  phase1, transactions, market-inputs, sync, session
  components/guards/
  app/api/auth/session/   BFF login | refresh | logout
  app/auth/callback/      access handoff (memory only)
  proxy.ts                optimistic session gate → web /login
```

### Auth / token flow

1. User logs in on **web** → `POST {PANEL}/api/auth/session/login` with credentials.
2. Panel BFF calls Django `POST /auth/login/`, sets **HttpOnly refresh** (+ `kf_session` flag) on **panel** origin, returns `{ access }` only.
3. Web redirects to `panel/auth/callback#access=...` (refresh **never** in URL).
4. Panel stores access in **memory**; loads `/auth/me/`.
5. On reload: no access → BFF `POST /api/auth/session/refresh` (cookie only) → new access → `/auth/me/`.
6. Axios 401 → single-flight refresh (credentials, no refresh body) → retry once.
7. Logout → BFF logout + clear access + clear cookies → web `/login`.
8. `proxy.ts` redirects if `kf_session` missing → `${NEXT_PUBLIC_WEB_URL}/login`.

### Query-key conventions

```ts
queryKeys.auth.me()
queryKeys.portfolio.phase1()
queryKeys.portfolio.phase2(filters)
queryKeys.portfolio.phase3(filters)
queryKeys.portfolio.transactions()
queryKeys.portfolio.marketInputs()
queryKeys.portfolio.tradeImpact(id)
```

### Env

- Panel: `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_WEB_URL`
- Web: `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_PANEL_URL`
- Browser API base for panel data: same-origin `/api/backend` (rewrite).

### Shared UI rules

- Never recompute portfolio totals/PnL client-side.
- Never render `portfolio_id` / `transaction.id`.
- Null → `—` via `safeText`.
- Dual-support: `phase2_sync` | `sync_2phase`; `K18_XAU` | `XAU_18K`.

---

## Task checklist

### T00 Setup — secure client

- [x] Goal: axios + memory access token + cookie refresh + QueryClient + env
- Done: `lib/env.ts`, `lib/api/*`, QueryProvider defaults, `.env.example`

### T00b BFF + proxy

- [x] Session Route Handlers + `/api/backend` rewrite + `proxy.ts` gate

### T01 Shared UI rules

- [x] formatters, colors, asset-labels, portfolio-session, sync + Vitest

### T02-W Web auth

- [x] login/register → panel BFF → callback hash access only

### T02-P Panel auth

- [x] AuthProvider hydrate, UserMenu, RequireAuth/RequireTier/AdminGuard, callback page

### T00-tests Auth security tests

- [x] token-store + refresh single-flight + formatters/sync tests (`pnpm --filter panel test`)

### T03 Market inputs

- [x] hooks + MarketTicker + UsdIrrBadge + useSupportedAssets (loose types)

### T04 Phase 1

- [x] `/my-portfolio` wired to phase1 header/KPIs/holdings/admin debug

### T05 Transactions

- [x] history grid + create form + sonner toasts + phase1 cache update

### T06–T15

- [x] Scaffolded: phase2 URL filters + alerts/stats, trade-impact API, phase3 API, payment verify callback, feeds/indicators/technical registries, admin APIs + AdminGuard, CORS/CSRF docs, README. Charts/full UIs remain to tighten after backend shapes.

---

## Frontend token lifecycle

```
login (web→panel BFF) → Set-Cookie refresh (HttpOnly) + access JSON
  → callback sets access in memory
  → me()
reload → refresh (cookie) → access memory → me()
401 → single refresh → retry
logout → clear cookie + clear access
```

## Backend cookie contract (required)

See `docs/OPEN-QUESTIONS.md`. Frontend assumes:

- Login: access in body; refresh via Set-Cookie (or BFF bridge from JSON refresh temporarily)
- Refresh: cookie only; new access in body
- Logout: invalidate + clear cookie

## CORS / CSRF

- Prefer panel BFF (first-party cookie) to avoid cross-site cookie issues.
- Django must allowlist credentialed origins if called directly — never `*`.
- Do not disable Django CSRF; document header requirements when applicable.

## Dev vs prod cookies

| | Dev | Prod |
| --- | --- | --- |
| Secure | false (HTTP) | true |
| SameSite | Lax (BFF) | Lax (BFF) / None+Secure if cross-site API |
| Path | `/api/auth` | `/api/auth` |

---

## Phase 2 — «سبد من» checklist

Golden Rule: KPI/holdings from phase1 only; charts/alerts/donut/history from phase2 only. Price entry only via shared `PricePerUnitField` (no FX conversion on client).

- [x] **P2-T00** Shared helpers gap-fill: gold token, delta indicator, `resolveCapitalFlow`, signed percent if needed + tests
- [x] **P2-T01** Market inputs align: documented fields + `useSupportedAssets` with currency
- [x] **P2-T02** Phase1 KPI/holdings + cash for buy validation
- [x] **P2-T03** Reusable TransactionsTable + client pagination + onRowClick
- [x] **P2-T03b** `PricePerUnitField` + Add/Edit/Sell modals + `validation.ts` + `buildTransactionPayload` + tests
- [x] **P2-T04** Page shell, URL state, `useMyPortfolio`, README, header last_synced from phase2
- [x] **P2-T05** Phase2 widgets (alerts, TWR/value/donut/area, stats, monthly, history)
- [x] **P2-T06** TradeImpactModal
- [x] **P2-T07** Hardening

## Progress log

- Wave 1 + secure cookie auth implemented in panel/web; typecheck + vitest green.
- Backend cookie-native issuance still unconfirmed — BFF temporary JSON→HttpOnly bridge documented in OPEN-QUESTIONS.
- T06–T15: API/registry scaffolds landed; rich chart UIs deferred until response shapes confirmed.
- Phase 2 «سبد من» implemented (T00–T07 + T03b): shared PricePerUnitField, URL state, phase2 charts (lazy recharts), TradeImpactModal.
