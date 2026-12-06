import { describe, expect, it } from "vitest"
import { deltaArrow, deltaDirection } from "./delta"
import { resolveCapitalFlow } from "@/features/my-portfolio/resolve-capital-flow"
import { goldAccent } from "./colors"

describe("delta", () => {
  it("maps directions", () => {
    expect(deltaDirection(1)).toBe("up")
    expect(deltaDirection(-1)).toBe("down")
    expect(deltaDirection(0)).toBe("flat")
    expect(deltaArrow(2)).toBe("▲")
    expect(deltaArrow(-2)).toBe("▼")
  })
})

describe("resolveCapitalFlow", () => {
  it("picks irr vs usd", () => {
    const snap = { capital_flow_irr: 1000, capital_flow_usd: 2 }
    expect(resolveCapitalFlow(snap, "IRR")).toBe(1000)
    expect(resolveCapitalFlow(snap, "USD")).toBe(2)
  })
})

describe("goldAccent", () => {
  it("exposes stroke for charts", () => {
    expect(goldAccent.stroke).toBeTruthy()
  })
})
