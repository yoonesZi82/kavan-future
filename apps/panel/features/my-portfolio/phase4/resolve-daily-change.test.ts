import { describe, expect, it } from "vitest"
import { resolveDailyChange } from "./resolve-daily-change"

describe("resolveDailyChange", () => {
  it("increase scenario", () => {
    const r = resolveDailyChange({
      current: 105,
      yesterday: 100,
      changePercent: 5.0,
    })
    expect(r.missingYesterday).toBe(false)
    expect(r.changePercent).toBe(5)
  })

  it("decrease scenario", () => {
    const r = resolveDailyChange({
      current: 90,
      yesterday: 100,
      changePercent: -10.0,
    })
    expect(r.changePercent).toBe(-10)
  })

  it("null yesterday does not show 0%", () => {
    const r = resolveDailyChange({
      current: 105,
      yesterday: null,
      changePercent: 0.0,
    })
    expect(r.missingYesterday).toBe(true)
    expect(r.changePercent).toBeNull()
  })

  it("real sample from verification suite", () => {
    const portfolio = resolveDailyChange({
      current: 695.31,
      yesterday: 703.99,
      changePercent: -1.23,
    })
    const rate = resolveDailyChange({
      current: 304_200,
      yesterday: 299_200,
      changePercent: 1.67,
    })
    expect(portfolio.changePercent).toBe(-1.23)
    expect(rate.changePercent).toBe(1.67)
  })
})
