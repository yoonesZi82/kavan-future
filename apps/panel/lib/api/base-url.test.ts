import { describe, expect, it } from "vitest"
import { API, MARKET_PATHS } from "@/lib/api/endpoints"
import { joinApiUrl, normalizeApiBase } from "@/lib/api/base-url"

function collectPaths(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => collectPaths(v, out))
  else if (typeof value === "function") out.push((value as (x: never) => string)(1 as never))
  else if (value && typeof value === "object")
    Object.values(value).forEach((v) => collectPaths(v, out))
  return out
}

describe("API base url + endpoints", () => {
  it.each([
    "http://127.0.0.1:8000",
    "http://127.0.0.1:8000/",
    "http://127.0.0.1:8000/api",
    "http://127.0.0.1:8000/api/",
  ])("normalizes %s to host-only", (input) => {
    expect(normalizeApiBase(input)).toBe("http://127.0.0.1:8000")
  })

  it("never produces /api/api/ for any endpoint", () => {
    for (const base of ["http://h:8000", "http://h:8000/api"]) {
      for (const path of collectPaths(API)) {
        const url = joinApiUrl(base, path)
        expect(url).not.toContain("/api/api")
        expect(url.startsWith("http://h:8000/api/")).toBe(true)
      }
    }
  })

  it("phase1 resolves to exactly /api/portfolio/phase1/", () => {
    expect(joinApiUrl("http://h:8000/api", API.portfolio.phase1)).toBe(
      "http://h:8000/api/portfolio/phase1/"
    )
  })

  it("uses corrected contract paths", () => {
    expect(API.portfolio.marketInputs).toBe("/api/portfolio/market-inputs/")
    expect(API.portfolio.tradeImpact(5)).toBe("/api/portfolio/trade-impact/5/")
    expect(MARKET_PATHS.silverOnse).toBe("/api/silver-onse/")
    expect(MARKET_PATHS.imeSilverOhlcv).toBe("/api/ime-silver-ohlcv/")
    expect(MARKET_PATHS.crisisBreakoutRisk).toBe("/api/crisis-breakout-risk/")
    expect(API.admin.stats30Count).toContain("stats-30-days")
  })
})
