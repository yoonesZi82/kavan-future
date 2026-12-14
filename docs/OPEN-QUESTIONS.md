# Open Questions — Panel / Web API

Source of truth for the wire contract: `.cursor/md/API-Contract.md`.
Items marked **(contract gap)** are G1–G8 from that file's section 11.

## Backend gaps (from API-Contract §11)

1. **G1 — Add `account_level` to `GET /api/auth/me/`.** (contract gap, highest priority)
   `/auth/me/` returns only `id, username, role`. Without `account_level` the panel cannot gate Premium/VIP UI, so `resolveTier()` (`apps/panel/features/auth/tier.ts`) probes `GET /api/test-vip/` then `GET /api/test-premium/` (403 = no access, 401 = auth problem, other = unknown). The result is cached for hours. Once `account_level` ships, the probe is skipped automatically (`0` = free, `>=1` premium, `>=2` VIP).
2. **G2 — Canonical gold 18K symbol?** `GERAM18` (contract) vs `XAU_18K` vs `K18_XAU`. All three map to "طلا ۱۸ عیار" in `lib/asset-labels.ts` (label lookup only). The symbol sent to the API always comes from the keys of market-inputs `current_prices` / `asset_currencies`.
3. **G3 — Buy/sell body.** The contract lists `total_amount` and no `currency_input` / `usd_rate_at_transaction_date`; the "Toman golden rule" document requires the two currency fields. Current behavior (`build-transaction-payload.ts`): buy/sell do NOT send `total_amount` (backend calculates it); `currency_input` + `usd_rate_at_transaction_date` (= `current_usd_irr_rate` shown to the user) ARE sent behind `SEND_CURRENCY_FIELDS = true`. Questions: does the backend reject unknown fields? Is `total_amount` required for buy/sell (add only if it answers 400)?
4. **G4 — Edit/delete transaction endpoints.** Not documented. `update-transaction.ts` keeps a placeholder `PUT <transactions>/<id>/`; the Edit submit may 404/405. Delete in the transactions list (`delete-transaction.ts`) assumes `DELETE /api/portfolio/trade-impact/<id>/` (same URL as the PUT edit) — confirm with backend.
5. **G5 — Unknown inner shapes.** `transaction` / `phase1` / `phase2_sync` in the create response, `trade-impact` response, `phase4` response, market-inputs `current_prices` / `asset_currencies` inner keys, full-table models (§5.9, §6.3), live pipeline steps (§6.4). Run `apps/panel/scripts/inspect-feeds.ts` against a live backend and tighten `lib/api/schemas/*`.
6. **G6 — `POST /api/auth/logout/`**: how is the refresh token invalidated (blacklist)? Body is `{}` per contract. The panel always clears local tokens even if the call fails.
7. **G7 — `gold-ruler2` / `gold-quote2`** documented as OHL without `close`: typo or real? (`close` is optional in the schema.)
8. **G8 — Pagination `limit` / `offset`** for phase-2 `transactions` is not documented (client-side pagination + server seam for now).

## Auth & cookies (blocking until confirmed with backend)

9. **Does Django set an HttpOnly refresh cookie today, or return `refresh` in JSON?** Contract §3 returns `refresh` in the login JSON. Temporary frontend bridge: the panel BFF maps JSON `refresh` → HttpOnly `kf_refresh` (web seeds it via `/api/auth/session/seed`). Marked `TODO(backend)`.
10. **Cookie contract**: name, `Path`, `Domain`, `SameSite`, `Max-Age`, clear attributes on logout. (Refresh does NOT rotate: `/auth/refresh/` returns only `access`.)
11. **CSRF**: if cookie-authenticated POSTs hit Django directly, which CSRF header/cookie pair is required? Prefer the panel BFF to keep refresh first-party.
12. **CORS**: allowlist for `http://localhost:3001` (web) and `http://localhost:3004` (panel) with `Access-Control-Allow-Credentials: true`. Never `*` with credentials. Production origins TBD.
13. **Approval for the temporary BFF bridge** (JSON refresh → Set-Cookie on panel) until Django issues HttpOnly cookies natively.
14. **Phone usernames**: contract requires `+98...` (`^\+98\d{10}$`). A helper `normalizeIranPhone()` (`09xxxxxxxxx` → `+989xxxxxxxxx`) exists but is disabled (`NORMALIZE_LOCAL_PHONE = false`) until the backend confirms the accepted format.
15. **Login validation**: register enforces email-or-+98 phone + password min 6 (contract). Login is lenient (non-empty) so legacy accounts (e.g. superusers) can sign in. Confirm whether login usernames can be anything.

## Portfolio / guide discrepancies

16. `usd_irr_rate` (phase2) vs `usd_irr_rate_used` (phase1) → different contexts; do not merge names. `usd_rate_at_transaction_date` always uses market-inputs `current_usd_irr_rate`.
17. How / where to send `portfolio_id` on later requests — undocumented. The create-transaction body does NOT include it (not in the contract); `portfolio-session.ts` helper kept + TODO.
18. Subscription plan prices not in API — use placeholders on the pricing UI.

## Phase 2 discrepancies / assumptions

19. Trade-impact message fields: use table names `weight_message`, `asset_weight_message`, `impact_message` (not prose `message_weight*`).
20. Trade-day flag: support both `is_trade_day` and `day_trade_is`.
21. Donut = `latest_snapshot.holdings_breakdown[]`; area chart = `holdings_evolution.evolution_by_date` — confirm with backend.
22. Transactions `limit`/`offset` undocumented (see G8) — client-side pagination + server seam.
23. Cash card USD value not a documented phase-1 field — no silent conversion; TODO.
24. Price validation ASSUMPTIONS (product confirm): `TOMAN_LOW_RATIO` default `0.2`; `USD_AS_TOMAN_TOLERANCE` default `±25%`.
25. Inner shapes of phase-2 snapshots / evolution_by_date / trade_impact — loose types + TODO.

## Phase 3 / 4 discrepancies / assumptions

26. Field names: use API `available_assets` (not prose `assets_available`); `assets_usd_returns` (not `returns_usd_assets`); `color_hint` (support alias `hint_color`).
27. Dynamic support/resistance are single values but docs say “diagonal lines” — geometry undocumented. Frontend draws dashed horizontal `ReferenceLine` as safe fallback + `TODO(backend)`.
28. Shapes of `twr_analysis.reference_dates` (P1..P3) and `swings[]` undocumented — loose types + TODO.
29. TWR overlays: phase2 supplies `twr_chart.series`; phase3 supplies levels/swings as optional props on the same chart (not explicit in docs).
30. `comparison_asset` allowed values: API ref lists USDT | USD | none; dropdown symbols come from `available_assets[]` (e.g. BTC). Invalid symbol → HTTP 400 → reset to USDT.
31. Phase3 period set is `1W|1M|3M|6M|1Y|YTD|ALL` (default ALL). Shared URL may be `1D`/`CUSTOM` — frontend maps unsupported periods to `ALL` for phase3 only.
32. Phase4: auth requirement and error codes not in test output — assume Bearer + `TODO(backend)`.
33. Phase4 null-yesterday: backend sends `change_percent: 0.0` when `yesterday_*` is null. UI proposal: show “—” + tooltip instead of 0% via `resolveDailyChange()` (product confirm).

## Removed (superseded by API-Contract.md)

- `phase2_sync` vs `sync_2phase` → contract says `phase2_sync`.
- `XAU_18K` vs `K18_XAU` alias question → folded into G2 (`GERAM18` added).
- Guessed auth field names (`email`, `name`, nested tier paths) → contract: `{ username, password }`, `/me` = `{ id, username, role }`.
- Undocumented admin list/comment shapes and market-inputs top-level shape → documented in §7 / §8 (inner shapes remain G5).
- POST transaction field-name prose (`input_currency`) → see G3.

## Security limitations (honest)

- Backend cookie issuance is **not verified** in this repo (no Django code here).
- Claiming “refresh is HttpOnly end-to-end” requires Django (or the approved BFF bridge) to set the cookie; otherwise only the BFF bridge provides HttpOnly on the panel origin.
- `proxy.ts` uses a non-HttpOnly `kf_session` flag for optimistic redirects only — not a security boundary.
