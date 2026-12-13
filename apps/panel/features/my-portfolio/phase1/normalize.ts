import type { Phase1Data } from "./types"

function num(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined
}

/**
 * The live endpoint nests totals under `irr_view` / `usd_view`. Copy them onto
 * the flat fields the UI reads. Values are copied verbatim (never computed);
 * an explicit flat field still wins so the old shape keeps working.
 */
export function normalizePhase1Data(raw: Phase1Data): Phase1Data {
  const irr = raw.irr_view
  const usd = raw.usd_view
  return {
    ...raw,
    total_value_irr: num(raw.total_value_irr) ?? num(irr?.total_value_irr),
    cash_irr: num(raw.cash_irr) ?? num(irr?.cash_irr),
    total_realized_pnl_irr:
      num(raw.total_realized_pnl_irr) ?? num(irr?.total_realized_pnl_irr),
    total_unrealized_pnl_irr:
      num(raw.total_unrealized_pnl_irr) ?? num(irr?.total_unrealized_pnl_irr),
    pnl_amount_irr: num(raw.pnl_amount_irr) ?? num(irr?.pnl_amount_irr),
    pnl_percent_irr: num(raw.pnl_percent_irr) ?? num(irr?.pnl_percent_irr),
    total_value_usd: num(raw.total_value_usd) ?? num(usd?.total_value_usd),
    cash_usd: num(raw.cash_usd) ?? num(usd?.cash_usd),
  }
}
