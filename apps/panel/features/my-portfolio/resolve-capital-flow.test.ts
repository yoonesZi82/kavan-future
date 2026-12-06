import { describe, expect, it } from "vitest"
import { resolveCapitalFlow } from "./resolve-capital-flow"

describe("resolveCapitalFlow", () => {
  it("picks irr for IRR currency", () => {
    expect(
      resolveCapitalFlow(
        { capital_flow_irr: 1000, capital_flow_usd: 2 },
        "IRR"
      )
    ).toBe(1000)
  })

  it("picks usd for USD currency", () => {
    expect(
      resolveCapitalFlow(
        { capital_flow_irr: 1000, capital_flow_usd: 2 },
        "USD"
      )
    ).toBe(2)
  })

  it("returns null for missing", () => {
    expect(resolveCapitalFlow(null, "USD")).toBeNull()
    expect(resolveCapitalFlow({}, "IRR")).toBeNull()
  })
})
