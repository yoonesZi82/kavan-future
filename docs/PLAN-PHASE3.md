# Phase 3 (+ Phase 4) — «سبد من» checklist

Golden Rule: KPI/live = phase1; charts/history/alerts = phase2; TWR analysis/signals/comparison/USD returns = phase3; daily changes = phase4. Never recompute financials on the client.

- [x] **P3-T00** Data layer + URL `comparison_asset` + label/color/better mappers + tests
- [x] **P3-T01** TwrAnalysisCard (`insufficient_data` guard)
- [x] **P3-T02** Optional overlays on phase2 TwrChart (levels + swings)
- [x] **P3-T03** Signals: CrisisBox / BreakoutBox / RiskCard
- [x] **P3-T04** ComparisonPanel (dropdown + chart + summary + 400 reset)
- [x] **P3-T05** RealUsdReturnsTable
- [x] **P3-T06** Phase4 DailyChangeCards + `resolveDailyChange` tests
- [x] **P3-T07** Hardening a11y/RTL/lazy charts/README

## Progress log

- Implemented under `apps/panel/features/my-portfolio/{phase3,phase4}` and wired into `my-portfolio-grid.tsx`.
- Dynamic support/resistance: dashed horizontal ReferenceLine fallback (`TODO(backend)` for diagonal).
- Phase4 null-yesterday via `resolveDailyChange()` — never show 0% when yesterday is null.
