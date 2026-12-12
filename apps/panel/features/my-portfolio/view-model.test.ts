import { describe, expect, it } from "vitest"
import type { Phase1Holding } from "./phase1/types"
import {
  allocationSlices,
  computeTotals,
  filterHoldingRows,
  holdingsStatus,
  holdingsToCsv,
  toHoldingRows,
  topMovers,
} from "./view-model"

function holding(
  asset: string,
  overrides: Partial<Phase1Holding> = {}
): Phase1Holding {
  return {
    asset,
    total_quantity: 1,
    average_cost: 100,
    current_price: 110,
    market_value_irr: 110,
    unrealized_pnl_irr: 10,
    unrealized_pnl_percent: 10,
    realized_pnl_irr: 0,
    ...overrides,
  }
}

const HOLDINGS: Phase1Holding[] = [
  holding("BTC", {
    market_value_irr: 300,
    unrealized_pnl_irr: 100,
    unrealized_pnl_percent: 50,
  }),
  holding("ETH", {
    market_value_irr: 90,
    unrealized_pnl_irr: -10,
    unrealized_pnl_percent: -10,
  }),
  holding("USDT", {
    market_value_irr: 100,
    unrealized_pnl_irr: -5,
    unrealized_pnl_percent: -4.8,
  }),
  holding("GERAM18", {
    market_value_irr: 110,
    unrealized_pnl_irr: 10,
    unrealized_pnl_percent: 10,
  }),
]

describe("toHoldingRows", () => {
  it("keeps the raw API symbol and adds label + visual", () => {
    const rows = toHoldingRows(HOLDINGS)
    expect(rows[0]).toMatchObject({
      asset: "BTC",
      name: "بیت‌کوین",
      subLabel: "BTC/USDT",
    })
    expect(rows[3]).toMatchObject({ asset: "GERAM18", name: "طلا ۱۸ عیار" })
  })

  it("gives unknown assets a stable fallback visual", () => {
    const [a] = toHoldingRows([holding("XYZ")])
    const [b] = toHoldingRows([holding("XYZ")])
    expect(a?.accent).toBe(b?.accent)
    expect(a?.glyph).toBe("XY")
  })
})

describe("filterHoldingRows", () => {
  const rows = toHoldingRows(HOLDINGS)

  it("matches by symbol or Persian name", () => {
    expect(filterHoldingRows(rows, "btc", "all").map((r) => r.asset)).toEqual([
      "BTC",
    ])
    expect(filterHoldingRows(rows, "اتریوم", "all").map((r) => r.asset)).toEqual(
      ["ETH"]
    )
  })

  it("filters winners and losers", () => {
    expect(filterHoldingRows(rows, "", "winners")).toHaveLength(2)
    expect(filterHoldingRows(rows, "", "losers")).toHaveLength(2)
    expect(filterHoldingRows(rows, "", "all")).toHaveLength(4)
  })
})

describe("holdingsToCsv", () => {
  it("exports header + one raw-number line per holding", () => {
    const csv = holdingsToCsv(toHoldingRows([holding("BTC")]))
    const [header, line] = csv.split("\n")
    expect(header).toContain("asset,name,quantity")
    expect(line).toBe("BTC,بیت‌کوین,1,100,110,110,10,10,0")
  })
})

describe("holdingsStatus", () => {
  it("counts winners / losers and finds best / worst", () => {
    const status = holdingsStatus(HOLDINGS)
    expect(status.total).toBe(4)
    expect(status.winners).toBe(2)
    expect(status.losers).toBe(2)
    expect(status.best).toEqual({ name: "بیت‌کوین", percent: 50 })
    expect(status.worst).toEqual({ name: "اتریوم", percent: -10 })
  })

  it("handles an empty portfolio", () => {
    expect(holdingsStatus([])).toEqual({
      total: 0,
      winners: 0,
      losers: 0,
      best: null,
      worst: null,
    })
  })
})

describe("topMovers", () => {
  it("splits strictly negative / positive and sorts by magnitude", () => {
    const { losers, gainers } = topMovers(HOLDINGS)
    expect(losers.map((m) => m.asset)).toEqual(["ETH", "USDT"])
    expect(gainers.map((m) => m.asset)).toEqual(["BTC", "GERAM18"])
  })

  it("respects the limit and never lists zero-change assets", () => {
    const { gainers } = topMovers(
      [holding("A", { unrealized_pnl_percent: 0 }), ...HOLDINGS],
      1
    )
    expect(gainers).toHaveLength(1)
    expect(gainers[0]?.asset).toBe("BTC")
  })
})

describe("allocationSlices", () => {
  it("sums to 100% including cash and sorts descending", () => {
    const slices = allocationSlices(HOLDINGS, 100)
    const sum = slices.reduce((s, x) => s + x.percent, 0)
    expect(sum).toBeCloseTo(100, 6)
    expect(slices[0]?.id).toBe("BTC")
    expect(slices.some((s) => s.id === "cash")).toBe(true)
  })

  it("returns nothing when there is no value", () => {
    expect(allocationSlices([], undefined)).toEqual([])
  })
})

describe("computeTotals", () => {
  it("derives percentages from API numbers only", () => {
    const totals = computeTotals(
      {
        total_value_irr: 1000,
        total_realized_pnl_irr: 50,
        total_unrealized_pnl_irr: 95,
      },
      HOLDINGS
    )
    // cost basis = sum(value - unrealized) = 200 + 100 + 105 + 100 = 505
    expect(totals.unrealizedPercent).toBeCloseTo((95 / 505) * 100, 6)
    expect(totals.realizedPercent).toBeCloseTo(5, 6)
    expect(totals.totalPnl).toBe(145)
    expect(totals.totalPnlPercent).toBeCloseTo(14.5, 6)
  })

  it("returns null instead of inventing numbers when fields are missing", () => {
    const totals = computeTotals({}, [])
    expect(totals).toEqual({
      realized: null,
      unrealized: null,
      totalPnl: null,
      totalValue: null,
      unrealizedPercent: null,
      realizedPercent: null,
      totalPnlPercent: null,
    })
  })
})
