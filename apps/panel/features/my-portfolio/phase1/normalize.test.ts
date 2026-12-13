import { describe, expect, it } from "vitest"
import {
  slicesFromShares,
  statusWithCounts,
  valueSeriesFromTwr,
  holdingsStatus,
  computeTotals,
} from "../view-model"
import { normalizePhase1Data } from "./normalize"

const LIVE = {
  irr_view: {
    cash_irr: 1_000_000_000,
    pnl_amount_irr: 0,
    pnl_percent_irr: 0,
    total_value_irr: 1_000_000_000,
    total_realized_pnl_irr: 0,
    total_unrealized_pnl_irr: 0,
  },
  usd_view: { cash_usd: 3415.3, total_value_usd: 3415.3 },
  holdings: [],
}

describe("normalizePhase1Data", () => {
  it("lifts totals out of irr_view / usd_view verbatim", () => {
    const data = normalizePhase1Data(LIVE)
    expect(data.total_value_irr).toBe(1_000_000_000)
    expect(data.cash_irr).toBe(1_000_000_000)
    expect(data.total_realized_pnl_irr).toBe(0)
    expect(data.total_unrealized_pnl_irr).toBe(0)
    expect(data.total_value_usd).toBe(3415.3)
    expect(data.cash_usd).toBe(3415.3)
  })

  it("lets an explicit flat field win", () => {
    expect(
      normalizePhase1Data({ ...LIVE, total_value_irr: 5 }).total_value_irr
    ).toBe(5)
  })
})

describe("live-shape view-model helpers", () => {
  it("uses the API's own overall P&L when present", () => {
    const data = normalizePhase1Data({
      ...LIVE,
      irr_view: { ...LIVE.irr_view, pnl_amount_irr: 12, pnl_percent_irr: 3.5 },
    })
    const totals = computeTotals(data, [])
    expect(totals.totalPnl).toBe(12)
    expect(totals.totalPnlPercent).toBe(3.5)
  })

  it("builds slices from asset_shares with cash labelled", () => {
    const slices = slicesFromShares([
      { asset: "IRR_CASH", share_percent: 100 },
    ])
    expect(slices).toEqual([
      { id: "cash", label: "نقدینگی", percent: 100, color: "#38bdf8" },
    ])
  })

  it("extracts value series only with ≥ 2 points", () => {
    expect(
      valueSeriesFromTwr(
        [
          { date: "a", value_usd: 1 },
          { date: "b", value_usd: 2 },
        ],
        "value_usd"
      )
    ).toEqual([1, 2])
    expect(valueSeriesFromTwr([{ date: "a", value_usd: 1 }], "value_usd")).toBeNull()
  })

  it("prefers API asset counts", () => {
    const status = statusWithCounts(holdingsStatus([]), {
      total_assets_count: 3,
      profitable_count: 2,
      losing_count: 1,
    })
    expect(status).toMatchObject({ total: 3, winners: 2, losers: 1 })
  })
})
