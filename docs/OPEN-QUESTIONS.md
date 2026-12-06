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

## Phase 2 discrepancies / assumptions

15. Trade-impact message fields: use table names `weight_message`, `asset_weight_message`, `impact_message` (not prose `message_weight*`).

16. Trade-day flag: support both `is_trade_day` and `day_trade_is`.

17. Donut = `latest_snapshot.holdings_breakdown[]`; area chart = `holdings_evolution.evolution_by_date` — confirm with backend.

18. Transactions `limit`/`offset` undocumented — client-side pagination + server seam.

19. Cash card USD value not a documented phase-1 field — no silent conversion; TODO.

20. POST transaction field names: JSON example uses `currency_input` + `usd_rate_at_transaction_date` (prose said `input_currency`) — confirm.

21. UPDATE transaction endpoint undocumented — Edit modal isolates call behind TODO.

22. Price validation ASSUMPTIONS (product confirm): `TOMAN_LOW_RATIO` default `0.2`; `USD_AS_TOMAN_TOLERANCE` default `±25%`.

23. Inner shapes of phase-2 snapshots / evolution_by_date / trade_impact — loose types + TODO.

## Phase 3 / 4 discrepancies / assumptions

24. Field names: use API `available_assets` (not prose `assets_available`); `assets_usd_returns` (not `returns_usd_assets`); `color_hint` (support alias `hint_color`).

25. Dynamic support/resistance are single values but docs say “diagonal lines” — geometry undocumented. Frontend draws dashed horizontal `ReferenceLine` as safe fallback + `TODO(backend)`.

26. Shapes of `twr_analysis.reference_dates` (P1..P3) and `swings[]` undocumented — loose types + TODO.

27. TWR overlays: phase2 supplies `twr_chart.series`; phase3 supplies levels/swings as optional props on the same chart (not explicit in docs).

28. `comparison_asset` allowed values: API ref lists USDT | USD | none; dropdown symbols come from `available_assets[]` (e.g. BTC). Invalid symbol → HTTP 400 → reset to USDT.

29. Phase3 period set is `1W|1M|3M|6M|1Y|YTD|ALL` (default ALL). Shared URL may be `1D`/`CUSTOM` — frontend maps unsupported periods to `ALL` for phase3 only.

30. Phase4: auth requirement and error codes not in test output — assume Bearer + `TODO(backend)`.

31. Phase4 null-yesterday: backend sends `change_percent: 0.0` when `yesterday_*` is null. UI proposal: show “—” + tooltip instead of 0% via `resolveDailyChange()` (product confirm).

## Security limitations (honest)

- Backend cookie issuance is **not verified** in this repo (no Django code here).
- Claiming “refresh is HttpOnly end-to-end” requires Django (or approved BFF bridge) to set the cookie; otherwise only the BFF bridge provides HttpOnly on the panel origin.
- `proxy.ts` uses a non-HttpOnly `kf_session` flag for optimistic redirects only — not a security boundary.
