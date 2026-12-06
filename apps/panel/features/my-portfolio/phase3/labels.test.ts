import { describe, expect, it } from "vitest"
import { directionLabel, powerLabel, structureLabel } from "./labels"
import { colorHintClasses, resolveColorHint } from "./color-hint"
import { betterEmoji, resolveBetter } from "./better-winner"
import { toPhase3Period } from "./period"

describe("phase3 labels", () => {
  it("maps direction/power/structure", () => {
    expect(directionLabel("Up")).toBe("صعودی")
    expect(powerLabel("High")).toBe("زیاد")
    expect(structureLabel("Accelerating")).toBe("شتاب‌دار")
    expect(directionLabel(null)).toBe("—")
  })
})

describe("color_hint", () => {
  it("prefers color_hint and accepts hint_color alias", () => {
    expect(resolveColorHint("orange")).toBe("orange")
    expect(resolveColorHint(undefined, "dark_red")).toBe("dark_red")
    expect(colorHintClasses("green").border).toContain("gain")
  })
})

describe("better winner", () => {
  it("resolves portfolio/asset and emoji", () => {
    expect(resolveBetter("portfolio")).toBe("portfolio")
    expect(betterEmoji("portfolio")).toBe("🏆")
    expect(resolveBetter("nope")).toBe("unknown")
  })
})

describe("toPhase3Period", () => {
  it("maps unsupported shared periods to ALL", () => {
    expect(toPhase3Period("1M")).toBe("1M")
    expect(toPhase3Period("1D")).toBe("ALL")
    expect(toPhase3Period("CUSTOM")).toBe("ALL")
  })
})
