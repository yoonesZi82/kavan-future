import { describe, expect, it } from "vitest"
import { buildDailyChangeRows } from "./build-daily-change-rows"
import type { Phase4Data } from "./types"

const SAMPLE: Phase4Data = {
  as_of_date: "2026-12-13",
  assets_daily_changes: {
    XAU_18K: {
      symbol: "XAU_18K",
      as_of_date: "2026-12-13",
      current_price: 25_600_700,
      previous_price: 25_600_700,
      change_amount: 0,
      change_percent: 0,
      direction: "neutral",
    },
    USDT: {
      symbol: "USDT",
      as_of_date: "2026-12-12",
      current_price: 293_105,
      previous_price: 294_619,
      change_amount: -1514,
      change_percent: -0.51,
      direction: "down",
    },
  },
  portfolio: {
    current_value_usd: 1050.29,
    yesterday_value_usd: 1050.29,
    change_percent: 0,
  },
  // Duplicates — must not become rows.
  usd_rate: {
    current_rate: 293_105,
    yesterday_rate: 294_619,
    change_percent: -0.51,
  },
  geram18_daily_change: {
    symbol: "XAU_18K",
    current_price: 25_600_700,
    previous_price: 25_600_700,
    change_amount: 0,
    change_percent: 0,
  },
}

describe("buildDailyChangeRows", () => {
  it("builds USDT, gold, then portfolio — no duplicate rate rows", () => {
    const rows = buildDailyChangeRows(SAMPLE)
    expect(rows.map((r) => r.id)).toEqual(["USDT", "XAU_18K", "portfolio"])
    expect(rows[0]).toMatchObject({
      changeAmount: -1514,
      changePercent: -0.51,
      unit: "toman",
    })
    expect(rows[2]).toMatchObject({
      label: "ارزش سبد",
      changeAmount: 0,
      unit: "usd",
      asOfDate: "2026-12-13",
    })
  })

  it("computes portfolio delta only when both values exist", () => {
    const rows = buildDailyChangeRows({
      portfolio: { current_value_usd: 10, yesterday_value_usd: 7, change_percent: 1 },
    })
    expect(rows[0]?.changeAmount).toBe(3)
  })

  it("returns [] for empty payloads", () => {
    expect(buildDailyChangeRows(undefined)).toEqual([])
    expect(buildDailyChangeRows({})).toEqual([])
  })
})
