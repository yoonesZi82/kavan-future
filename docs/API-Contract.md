# API Contract (source of truth) — Backend ↔ Frontend

> این فایل قرارداد واقعی و تأییدشده API بکاند است (از فهرست endpoint ها و نمونه ریسپانس‌های خود بکاند). **اگر با راهنماهای قبلی (PDF/MD فاز ۱ تا ۳) اختلاف داشت، این فایل برنده است.**
> Persian UI rules (RTL, Jalali dates, colors, formats) are in the earlier guides; this file only defines the **wire contract**.

---

## 0. Instructions for Cursor (read first)

1. Treat this file as the single source of truth for URLs, request bodies and response shapes.
2. Several URLs in the older guides are WRONG (see section 2). Fix them everywhere.
3. Create ONE central file `src/lib/api/endpoints.ts` (section 9) and never hardcode URL strings in components/hooks.
4. Never invent fields. Where this file says `UNKNOWN`, type loosely, add `// TODO(backend)` and list it in `docs/OPEN-QUESTIONS.md`.
5. Do the alignment task in section 10 (audit + fix), then report what changed.

---

## 1. Conventions

- Base URL: `NEXT_PUBLIC_API_BASE_URL` (local: `http://127.0.0.1:8000`). **All paths below start with `/api/`.** Make sure the env var + path prefix are not duplicated (`.../api` + `/api/...`).
- Headers: `Content-Type: application/json`. Authenticated endpoints: `Authorization: Bearer <access_token>`.
- Errors: HTTP 400/401/403/404/429/500 with a JSON body containing `error` or `detail`. Always surface them in the UI.
- Rate limit: `POST /api/auth/register/` is limited to **5 requests/minute** → handle HTTP 429 with a friendly Persian message.
- Roles: `superadmin | admin | member | customer`. Subscription tier is `account_level` (0 = free, ≥1 premium, ≥2 VIP) — see gap G1.
- Money: Toman unless the field name says `usd`. Dates: Gregorian `YYYY-MM-DD` / ISO-8601 → convert to Jalali on the frontend.

---

## 2. URL corrections (old guide → REAL backend path)

| Old (wrong) in guides | Real path |
|---|---|
| `/api/portfolio/marketinputs/` | `/api/portfolio/market-inputs/` |
| `/api/portfolio/tradeimpact/<id>/` | `/api/portfolio/trade-impact/<transaction_id>/` |
| `/api/silveronse/` | `/api/silver-onse/` |
| `/api/imesilver-ohlcv/` | `/api/ime-silver-ohlcv/` |
| `/api/silvershemsh-ime/` | `/api/silver-shemsh-ime/` |
| `/api/goldruler/latest/` | `/api/gold-ruler/latest/` |
| `/api/realvalue-gold24/` | `/api/real-value-gold24/` |
| `/api/real-goldbourse24/` | `/api/real-gold-bourse24/` |
| `/api/signal-powergold/` | `/api/signal-power-gold/` |
| `/api/tetherefficiency/` | `/api/tether-efficiency/` |
| `/api/iransilver-imeefficiency/` | `/api/iransilver-ime-efficiency/` |
| `/api/dailyanalysis2/` | `/api/daily-analysis2/` |
| `/api/crisisbreakout-risk/` | `/api/crisis-breakout-risk/` |
| `/api/users/subscriptions/stats30-days/...` | `/api/users/subscriptions/stats-30-days/...` |

Field-name decisions (when older docs disagree):
- Transaction create response sync flag: **`phase2_sync`** (not `sync_2phase`).
- Gold 18K asset symbol in the transactions example: **`GERAM18`**. Older docs also used `XAU_18K` and `K18_XAU`. Keep ONE alias map (`GERAM18`, `XAU_18K`, `K18_XAU` → "طلا ۱۸ عیار") and confirm with backend (gap G2).

---

## 3. Auth

### POST `/api/auth/register/` — public, rate limit 5/min
Request:
```json
{ "username": "user@example.com or +989123456789", "password": "string (min 6 chars)" }
```
Response 201:
```json
{ "id": 1, "username": "user@example.com", "role": "member" }
```
Validation: `username` must be an email OR a phone in `+98...` format; `password` min 6 chars. Register does NOT return tokens → after success call login.

### POST `/api/auth/login/` — public
Request: `{ "username": "...", "password": "..." }`
Response 200:
```json
{ "refresh": "jwt_refresh_token", "access": "jwt_access_token", "user": { "id": 1, "username": "user@example.com", "role": "member" } }
```

### POST `/api/auth/token/` — public (plain SimpleJWT obtain; prefer `/login/`)
Request: `{ "username": "string", "password": "string" }` → Response 200: `{ "refresh": "...", "access": "..." }`

### POST `/api/auth/refresh/` (alias: `/api/auth/token/refresh/`) — public
Request: `{ "refresh": "jwt_refresh_token" }` → Response 200: `{ "access": "new_jwt_access_token" }`
Note: only `access` is returned (no refresh rotation). Keep the same refresh token.

### POST `/api/auth/logout/` — Bearer
Request body: `{}` → Response 200: `{ "message": "Logged out" }`
(How the refresh token is invalidated is undocumented, gap G6. Always clear local tokens even if the call fails.)

### GET `/api/auth/me/` — Bearer
Response 200: `{ "id": 1, "username": "user@example.com", "role": "member" }`
⚠ No `account_level` here (gap G1).

### PUT `/api/auth/me/` — Bearer (update account)
Request (both optional): `{ "username": "optional_new_email_or_+98_phone", "password": "optional_new_password_min_6_chars" }`
Response 200: `{ "message": "Account updated successfully" }`

### DELETE `/api/auth/me/` — Bearer (delete account)
Response 200: `{ "message": "Account permanently deleted. Payment history preserved as anonymous." }`
UI: require a confirmation dialog, then clear tokens + redirect to `/`.

---

## 4. Payments & subscriptions

### POST `/api/payment/request/` — Bearer
Request: `{ "plan_id": "premium_1_month" | "premium_6_months" }`
Response 200: `{ "payment_url": "https://sandbox.zarinpal.com/pg/StartPay/<authority>", "authority": "string", "invoice_id": 1 }`
Gateway = ZarinPal. Redirect with `window.location.href = payment_url`.

### GET `/api/payment/verify/?Authority=<authority>&Status=OK` — public (gateway callback)
Response 200: `{ "message": "Payment successful!", "ref_id": 123456, "amount": 150000 }`
Call exactly once; skip when `Status !== 'OK'`.

### GET `/api/test-premium/` — Bearer, requires `account_level >= 1`
Response 200: `{ "asset": "Gold 18k", "signal": "BUY", "entry_price": 4500000, "stop_loss": 4450000 }` (403 if not subscribed)

### GET `/api/test-vip/` — Bearer, requires `account_level >= 2`
Response 200: `{ "trend": "Strong Bullish", "whale_activity": "High accumulation detected" }` (403 if not VIP)

---

## 5. Market data (all public GET)

### 5.1 Single-value series → `[{ "date": "YYYY-MM-DD", "value": number }]`
```
/api/gold-ruler/            /api/price-changes-tala18/   /api/gold-quote/
/api/real-value-tala18/     /api/real-value-gold24/      /api/real-gold-bourse24/
/api/gold18-bubble/         /api/powers-gold/            /api/gold18-efficiency/
/api/tether-efficiency/     /api/iransilver-ime-efficiency/   /api/iransilver_bubble/
```
Note the one underscore path: `/api/iransilver_bubble/`.

### 5.2 Latest value → `{ "date": "YYYY-MM-DD", "value": number }`
```
/api/gold-ruler/latest/     /api/price-changes-tala18/latest/
```

### 5.3 `/api/tala18-abshodeh-estjt/` → `[{ "date": "...", "price": number }]`

### 5.4 OHL series (documented WITHOUT `close` — possibly a typo, gap G7)
`/api/gold-ruler2/`, `/api/gold-quote2/` → `[{ "date", "open", "high", "low" }]`

### 5.5 OHLC series → `[{ "date", "open", "high", "low", "close" }]`
```
/api/bitau/   /api/xauxag/   /api/biteth/   /api/power-gold-iranbroker/   /api/silver-base/
```

### 5.6 OHLCV raw series → `[{ "date", "timestamp": number (unix seconds), "open", "high", "low", "close", "volume" }]`
```
/api/geram18_raw2/   /api/usdt_raw2/   /api/ime-silver-ohlcv/
```
(`geram18_raw2` and `usdt_raw2` use underscores.)

### 5.7 `/api/signal-power-gold/` → `[{ "date", "ma10": number, "deviation": number, "signal": string }]`

### 5.8 `/api/silver-shemsh-ime/` → `[{ "date", "contract": string, "last_settlement", "first_traded", "last_traded", "high_price", "low_price" }]` (numbers)

### 5.9 Full-table models (UNKNOWN exact columns; "all columns of the model table, e.g. id, date, open, high, low, close, price, volume")
```
/api/btc/  /api/eth/  /api/geram18/  /api/usdt/  /api/silver-onse/  /api/xau-onse/  /api/ime-silver/
```
→ type as `Record<string, unknown>[]`, add a dev script that prints real keys.

---

## 6. Technical & swing analysis (public GET)

### 6.1 `/api/daily-analysis/` → array of
```json
{
  "date": "YYYY-MM-DD", "asset": "GERAM18",
  "direction": "string", "direction_label": "string", "power_label": "string",
  "velocity_norm": 0.0, "acceleration_norm": 0.0,
  "structure_label": "string", "range_regime": "string",
  "static_support": 0.0, "static_resistance": 0.0,
  "crisis": false, "breakout": false,
  "fib_236_alert": false, "fib_236_message": "string",
  "risk_assessment": "string", "signal": "string", "alert_start_time": "string"
}
```

### 6.2 `/api/swing2/geram18/db/` → same as 6.1 plus
`dynamic_support_value`, `dynamic_resistance_value`, `fib_236_strong_alert: boolean`, `fib_236_strong_message: string`, `fib_236_level: number`

### 6.3 Full models (UNKNOWN exact columns: "all columns of the model")
`/api/daily-analysis2/` (DailyAnalysis2), `/api/swing3/daily-analysis/` (Swing3DailyAnalysis), `/api/swing3/tether/daily-analysis/` (Swing3TetherDailyAnalysis)

### 6.4 Live pipeline steps (UNKNOWN shape: "live calculated list/dict output")
```
/api/soying/  /api/direction/  /api/intensity/  /api/structure/  /api/breakout-crisis/  /api/crisis-breakout-risk/
```

---

## 7. Admin & users (Bearer, admin-level roles)

### PUT `/api/users/<username>/role/`
Request: `{ "role": "superadmin" | "admin" | "member" | "customer" }`
Response 200: `{ "message": "Role updated successfully.", "username": "string", "new_role": "admin" }`

### GET `/api/users/subscriptions/`
```json
{
  "premium_plan": [{ "username": "string", "role": "member", "last_purchased_amount": 150000, "last_invoice_date": "2026-12-09T12:00:00Z", "last_invoice_code": "string" }],
  "vip_plan":     [{ "username": "string", "role": "member", "last_purchased_amount": 800000, "last_invoice_date": "2026-12-09T12:00:00Z", "last_invoice_code": "string" }]
}
```

### GET `/api/users/unsubscribed/` → `{ "unsubscribed_users": [{ "username": "string", "role": "member" }] }`

### GET `/api/users/subscriptions/daily/`
```json
{ "date": "2026-12-09", "total_today": 1,
  "daily_subscriptions": [{ "username": "string", "role": "member", "account_level": 1, "last_purchased_amount": 150000, "last_invoice_date": "2026-12-09T12:00:00Z", "last_invoice_code": "string" }] }
```

### GET `/api/users/subscriptions/stats-30-days/count/` → `{ "period": "Last 30 Days", "total_subscriptions": 0 }`
### GET `/api/users/subscriptions/stats-30-days/revenue/` → `{ "period": "Last 30 Days", "total_earned": 0.0 }` (Toman)

### GET `/api/admin/comments/` → `{ "comments": [{ "id": 1, "author": "admin_username", "text": "string", "created_at": "2026-12-09T12:00:00Z" }] }`
### POST `/api/admin/comments/`
Request: `{ "text": "string" }` → Response 201: `{ "message": "Comment saved successfully.", "id": 1, "text": "string", "created_at": "2026-12-09T12:00:00Z" }`

---

## 8. Portfolio (all Bearer)

### GET `/api/portfolio/market-inputs/`
```json
{ "usdt_source": "usdt_price_raw2", "usdt_as_of_date": "2026-12-09", "current_usd_irr_rate": 0.0,
  "historical_usd_days_count": 0, "current_prices": {}, "asset_currencies": {} }
```
`current_prices` / `asset_currencies` inner shape: object keyed by asset symbol (values: price / `"TOMAN"|"USD"`), exact keys UNKNOWN.

### GET `/api/portfolio/transactions/`
```json
{ "portfolio_id": 1,
  "transactions": [{ "id": 1, "transaction_type": "buy", "asset": "GERAM18", "quantity": 10.0, "price_per_unit": 4500000.0,
                     "total_amount": 45000000.0, "is_capital_flow": false, "transaction_date": "2026-12-09", "notes": "" }] }
```
(for deposit/withdraw: `asset`, `quantity`, `price_per_unit` are `null`, `is_capital_flow` is `true`).

### POST `/api/portfolio/transactions/`
Buy / sell body:
```json
{ "transaction_type": "buy | sell", "asset": "GERAM18", "quantity": 10.0, "price_per_unit": 4500000.0,
  "total_amount": 45000000.0, "transaction_date": "2026-12-09", "notes": "" }
```
Deposit / withdraw body (no asset/quantity/price):
```json
{ "transaction_type": "deposit | withdraw", "total_amount": 10000000.0, "transaction_date": "2026-12-09", "notes": "" }
```
Response 201:
```json
{ "message": "Transaction recorded and Phase 1 & Phase 2 updated.", "transaction": {}, "phase1": {}, "phase2_sync": {} }
```
Inner shapes of `transaction`, `phase1`, `phase2_sync` UNKNOWN here (phase1 shape = the phase-1 summary below).
⚠ Conflict (gap G3): the "currency / Toman golden rule" document requires `currency_input` and `usd_rate_at_transaction_date` for buy/sell, but this contract's buy/sell body does not list them (and includes `total_amount`). Isolate the payload builder in one function; confirm with backend before shipping.

### GET `/api/portfolio/phase1/?refresh=true|false` (default false)
`{ "last_synced_at": "ISO-8601", "data": {...} }` — `data` fields (from the phase-1 guide): `portfolio_id, usd_irr_rate_used, cash_irr, total_value_irr, total_value_usd, total_realized_pnl_irr, total_unrealized_pnl_irr, holdings[]{ asset, total_quantity, average_cost, current_price, market_value_irr, realized_pnl_irr, unrealized_pnl_irr, unrealized_pnl_percent }`.

### GET `/api/portfolio/phase2/`
Query: `period` (`1D|1W|1M` default `1M`, `3M|6M|1Y|YTD|ALL|CUSTOM`), `currency` (`USD` default | `IRR`), `start_date`, `end_date` (`YYYY-MM-DD`, for CUSTOM), `transaction_id` (int), `refresh` (`true|false`).
Response: `{ "last_synced_at": "ISO-8601", "data": {...} }` — `data` shape as in the phase-2 guide (metadata, latest_snapshot, alerts[], monthly_comparison, history, twr_chart, value_chart, holdings_evolution, statistics, transactions, trade_impact).

### GET `/api/portfolio/trade-impact/<transaction_id>/`
Response shape: not given here (`{}`); use the trade-impact shape from the phase-2 guide (`transaction_id, transaction_date, transaction_type, asset, window, chart_data[], twr_summary, impact_analysis`).

### GET `/api/portfolio/phase3/`
Query: `period` (`1W|1M|3M|6M|1Y|YTD|ALL` default `ALL`), `comparison_asset` (`USDT` default | `USD` | `none`).
Response: `{ "last_synced_at": "ISO-8601", "data": {...} }` — shape as in the phase-3 guide.

### GET `/api/portfolio/phase4/`
Response: `{ "last_synced_at": "ISO-8601", "data": {...} }` — shape as in the phase-4 section of the phase-3 guide (`portfolio{current_value_usd,yesterday_value_usd,change_percent}`, `usd_rate{current_rate,yesterday_rate,change_percent}`).

---

## 9. `src/lib/api/endpoints.ts` (create exactly this)

```ts
export const API = {
  auth: {
    register: '/api/auth/register/',
    login: '/api/auth/login/',
    token: '/api/auth/token/',
    refresh: '/api/auth/refresh/', // alias: /api/auth/token/refresh/
    logout: '/api/auth/logout/',
    me: '/api/auth/me/', // GET | PUT | DELETE
  },
  payment: {
    request: '/api/payment/request/',
    verify: '/api/payment/verify/', // ?Authority=&Status=
    testPremium: '/api/test-premium/',
    testVip: '/api/test-vip/',
  },
  market: {
    singleValue: [
      'gold-ruler', 'price-changes-tala18', 'gold-quote', 'real-value-tala18', 'real-value-gold24',
      'real-gold-bourse24', 'gold18-bubble', 'powers-gold', 'gold18-efficiency', 'tether-efficiency',
      'iransilver-ime-efficiency', 'iransilver_bubble',
    ].map((s) => `/api/${s}/`),
    latest: { goldRuler: '/api/gold-ruler/latest/', priceChangesTala18: '/api/price-changes-tala18/latest/' },
    tala18Abshodeh: '/api/tala18-abshodeh-estjt/',
    ohl: ['/api/gold-ruler2/', '/api/gold-quote2/'],
    ohlc: ['/api/bitau/', '/api/xauxag/', '/api/biteth/', '/api/power-gold-iranbroker/', '/api/silver-base/'],
    ohlcvRaw: ['/api/geram18_raw2/', '/api/usdt_raw2/', '/api/ime-silver-ohlcv/'],
    signalPowerGold: '/api/signal-power-gold/',
    silverShemshIme: '/api/silver-shemsh-ime/',
    fullTables: ['btc', 'eth', 'geram18', 'usdt', 'silver-onse', 'xau-onse', 'ime-silver'].map((s) => `/api/${s}/`),
  },
  analysis: {
    daily: '/api/daily-analysis/',
    swing2Geram18: '/api/swing2/geram18/db/',
    daily2: '/api/daily-analysis2/',
    swing3: '/api/swing3/daily-analysis/',
    swing3Tether: '/api/swing3/tether/daily-analysis/',
    pipeline: ['soying', 'direction', 'intensity', 'structure', 'breakout-crisis', 'crisis-breakout-risk'].map((s) => `/api/${s}/`),
  },
  admin: {
    userRole: (username: string) => `/api/users/${encodeURIComponent(username)}/role/`,
    subscriptions: '/api/users/subscriptions/',
    unsubscribed: '/api/users/unsubscribed/',
    subscriptionsDaily: '/api/users/subscriptions/daily/',
    stats30Count: '/api/users/subscriptions/stats-30-days/count/',
    stats30Revenue: '/api/users/subscriptions/stats-30-days/revenue/',
    comments: '/api/admin/comments/', // GET | POST
  },
  portfolio: {
    marketInputs: '/api/portfolio/market-inputs/',
    transactions: '/api/portfolio/transactions/', // GET | POST
    phase1: '/api/portfolio/phase1/',
    phase2: '/api/portfolio/phase2/',
    tradeImpact: (id: number) => `/api/portfolio/trade-impact/${id}/`,
    phase3: '/api/portfolio/phase3/',
    phase4: '/api/portfolio/phase4/',
  },
} as const;
```

---

## 10. Alignment task for Cursor (do this now)

1. **Audit:** grep the whole repo for every URL string and for the old names in section 2 (`marketinputs`, `tradeimpact`, `silveronse`, `stats30-days`, `crisisbreakout-risk`, `signal-powergold`, ...). Produce a table: file → old → new.
2. **Fix:** replace all with constants from `API` in `src/lib/api/endpoints.ts`. No raw URL strings in features after this task.
3. **Base URL check:** confirm `baseURL` + `/api/...` never produces `/api/api/`.
4. **Auth alignment:**
   - register/login send `{ username, password }` (zod: username = email OR `^\+98\d{10}$` phone; password min 6).
   - login response: store `access`, `refresh`, and `user { id, username, role }`.
   - refresh: POST `{ refresh }` → only `access` returned; keep the old refresh token.
   - register is rate limited (5/min): map HTTP 429 to a Persian message.
   - add `PUT /auth/me/` (change username/password) and `DELETE /auth/me/` (delete account with a confirm dialog).
5. **Transactions:** deposit/withdraw bodies carry only `transaction_type`, `total_amount`, `transaction_date`, `notes`; use `phase2_sync` as the sync flag; keep the payload builder in ONE function (see gap G3).
6. **Asset labels:** add alias `GERAM18` → "طلا ۱۸ عیار" next to `XAU_18K` / `K18_XAU`.
7. **Subscription tier:** `/auth/me/` has no `account_level`; implement `useTier()` behind one function with `// TODO(backend)`; fall back to probing `/api/test-premium/` and `/api/test-vip/` (403 = no access) only if needed.
8. **Types/zod:** generate TypeScript types + zod schemas from the JSON shapes in sections 3–8 (UNKNOWN shapes stay loose).
9. **Docs:** update `docs/OPEN-QUESTIONS.md` with the gaps below and write `docs/API-ALIGNMENT-REPORT.md` listing everything changed.
10. Verify with `tsc --noEmit`, lint and unit tests; commit as `refactor(api): align endpoints with backend contract`.

---

## 11. Open gaps (ask the backend team)

| # | Gap |
|---|---|
| G1 | `/auth/me/` returns only `id, username, role` — no `account_level` / subscription tier. Needed to gate Premium/VIP UI. |
| G2 | Gold 18K symbol: `GERAM18` vs `XAU_18K` vs `K18_XAU` — which is canonical? |
| G3 | Buy/sell body: this contract has `total_amount` and no `currency_input` / `usd_rate_at_transaction_date`; the validation-rules document requires them. Which is final? |
| G4 | No edit/delete transaction endpoints documented. |
| G5 | Inner shapes UNKNOWN: `transaction` / `phase1` / `phase2_sync` in the create response, `trade-impact` response, `phase4` response, market-inputs `current_prices` / `asset_currencies`, full-table models (§5.9, §6.3) and live pipeline steps (§6.4). |
| G6 | `logout`: how is the refresh token invalidated (blacklist)? Body is `{}`. |
| G7 | `gold-ruler2` / `gold-quote2` are listed as OHL without `close` — typo or real? |
| G8 | Pagination `limit` / `offset` for phase-2 `transactions` is not documented. |
