# API Alignment Report

Source of truth: `.cursor/md/API-Contract.md` (section 10 tasks). Scope: `apps/panel` and `apps/web`. Not committed.

## 1. Audit (file -> old -> new)

| File | Old | New |
|---|---|---|
| `panel/features/my-portfolio/market-inputs/api.ts` | `/portfolio/marketinputs/` | `API.portfolio.marketInputs` = `/api/portfolio/market-inputs/` |
| `panel/features/my-portfolio/trade-impact/api.ts` | `/portfolio/tradeimpact/${id}/` | `API.portfolio.tradeImpact(id)` = `/api/portfolio/trade-impact/<id>/` |
| `panel/features/market/feeds.ts` | `/silveronse/`, `/imesilver-ohlcv/` | `/api/silver-onse/`, `/api/ime-silver-ohlcv/` |
| `panel/features/indicators/registry.ts` | `/goldruler/latest/`; invented `/bubbles/`, `/powers/`, `/efficiencies/` | `/api/gold-ruler/latest/`; real §5.1 paths (`gold18-bubble`, `powers-gold`, `gold18-efficiency`, ...) |
| `panel/features/technical/registry.ts` | `/crisisbreakout-risk/` | `/api/crisis-breakout-risk/` (+ swing2/daily2/swing3 entries) |
| `panel/features/admin/*`, `payment/api.ts`, `phase1-4/api.ts`, `transactions/api.ts`, `auth/api.ts` | raw `/users/...`, `/payment/...`, `/portfolio/...`, `/auth/me/` (no `/api` prefix) | `API.*` constants |
| `panel/app/api/auth/session/*` (BFF), `lib/auth/django.ts` users | raw `/auth/login/` etc. | `API.auth.*` |
| `panel/lib/api/client.ts` | `/auth/...` skip list | `API.auth.*` + `SESSION_API.*` |
| `web/lib/auth-api.ts` | `/auth/login/`, `/auth/register/`, raw panel seed path | `API.auth.*`, named `PANEL_SEED_PATH` |

No raw backend URL strings remain outside `lib/api/endpoints.ts` (verified by grep). Same-origin BFF paths live in `panel/lib/api/session-endpoints.ts`.

## 2. Base URL

- `NEXT_PUBLIC_API_BASE_URL` is now HOST-ONLY (`http://127.0.0.1:8000`); contract paths start with `/api/`.
- `getApiBaseUrl()` (both apps) strips a legacy trailing `/api`, so an old `.env.local` cannot produce `/api/api/`. Unit test: `panel/lib/api/base-url.test.ts`.
- Bug fixed on the way: `readPublic()` used dynamic `process.env[name]`, which Next never inlines in the browser bundle (the browser always used the fallback). Values are now read through static `process.env.NEXT_PUBLIC_*` accesses.
- `panel/next.config.ts` rewrite `/api/backend/:path*` now targets `{host}/api/:path*`, with an explicit trailing-slash rule and `skipTrailingSlashRedirect: true` (otherwise Next 308-strips the slash and upstream receives `/api/portfolio/phase1`).

## 3. Auth

- Login/register send `{ username, password }` only (web + panel BFF). Register uses the full email / +98 phone as `username` (no more `split("@")[0]`); the web "name" field was removed (not part of the contract).
- zod: `username` = email OR `^\+98\d{10}$`; `password` min 6. Applied to register and to the panel account dialog; login is intentionally lenient (see OPEN-QUESTIONS 15). `normalizeIranPhone()` (`09...` -> `+989...`) exists but is disabled (`NORMALIZE_LOCAL_PHONE = false`).
- Login response: `access`, `refresh` (-> HttpOnly cookie via BFF) and `user {id, username, role}` (`loginWithSession` returns `user`; `AuthProvider.setSessionFromAccess` can take it).
- Refresh: BFF posts `{ refresh }`, returns only `access`, keeps the SAME refresh cookie (no rotation).
- Register is always followed by login; HTTP 429 maps to a Persian message (web `postApi`, panel `errors.ts` + `error-copy.ts`, BFF register route).
- `/auth/me/` parsing reads `id, username, role`; `isAdmin` = `admin | superadmin`. Added `updateMe()` (PUT) and `deleteMe()` (DELETE) + `AccountDialog` (user menu) with a delete confirmation; after deletion tokens are cleared and the user is redirected to the absolute `NEXT_PUBLIC_WEB_URL`.
- Logout body is `{}` (G6); local tokens are always cleared.

## 4. Transactions (G3)

- `build-transaction-payload.ts` is the ONLY payload builder.
  - buy/sell: no `total_amount` (backend calculates; add only if it answers 400). `currency_input` + `usd_rate_at_transaction_date` (= market-inputs `current_usd_irr_rate`, never computed) only for buy/sell, behind `SEND_CURRENCY_FIELDS = true`. Submission is blocked if the rate is unknown.
  - deposit/withdraw: `transaction_type, total_amount, transaction_date, notes` only (the cash dialog now uses the builder).
  - `asset` comes from market-inputs keys; `normalizeGoldSymbol` is label-only.
- Sync flag is `phase2_sync` only (`sync_2phase` removed). Types: `id: number`, `is_capital_flow`, nullable asset fields, `portfolio_id`.
- `portfolio_id` is no longer added to the POST body (not in the contract).
- Edit endpoint remains a placeholder (G4).

## 5. Labels, tier, types

- `GERAM18` added next to `XAU_18K` / `K18_XAU` (one alias map; label lookup only).
- `useTier()` / `resolveTier()` (`features/auth/tier*.ts`): states `unknown | loading | free | premium | vip`; uses `account_level` when present, otherwise probes `/api/test-vip/` then `/api/test-premium/`. 403 = no access, 401 and network/5xx are never cached as "free" (tier stays `unknown`). Cached for 12h, invalidated on login/logout/payment (`refreshUser`). `RequireTier` shows a neutral skeleton while unresolved (no upsell flash); the user menu shows a skeleton badge.
- zod schemas for contract sections 3-8 in `panel/lib/api/schemas/*`; unknown shapes stay loose with `TODO(backend)`. `parseResponse()` = `safeParse` + `console.error` in production (returns raw data), strict (throws) only in test/dev.
  - Applied to: auth `/me`, payment, admin users/comments, market-inputs, transactions list/create.
  - NOT done: the admin pages (`/users`, `/subscriptions`) still render their mock data; only the API layer in `features/admin/users/api.ts` is typed with the real shapes. `phase1-4` responses keep their existing loose types.
- `scripts/inspect-feeds.ts` now prints the real keys of every UNKNOWN endpoint.

## 6. Docs

- `docs/OPEN-QUESTIONS.md`: G1 (`account_level` in `/auth/me/`) first, G2-G8 added; superseded items removed; phase-2/3/4 items kept.

## 7. Verification

- `pnpm --filter panel typecheck`, `lint` (0 errors, pre-existing warnings), `test` (12 files / 55 tests), `build`: pass.
- `pnpm --filter web typecheck`, `lint` (0 errors), `build`: pass.
- Rewrite check + smoke test were run against a LOCAL MOCK backend (no real Django backend was reachable at 127.0.0.1:8000), with `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8765/api` (legacy value, to prove the `/api` stripping):
  - `GET /api/backend/portfolio/phase1/` through the panel -> upstream received exactly `GET /api/portfolio/phase1/` (no `/api/api`, `/api` present, trailing slash kept).
  - BFF login -> upstream `POST /api/auth/login/ {"username","password"}`; browser got `{access, user}` (no refresh).
  - BFF refresh (cookie) -> upstream `POST /api/auth/refresh/ {"refresh":...}`; got `{access}`.
  - Deposit via the rewrite -> upstream `POST /api/portfolio/transactions/` with only `transaction_type,total_amount,transaction_date,notes`.
  - NOT verified: a real browser login through apps/web, the 429 flow, and anything against the real backend. Re-run phase1/login/refresh/deposit against the real backend once available.
