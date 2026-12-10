import { describe, expect, it, vi } from "vitest"
import { resolveTier, tierFromAccountLevel } from "./tier"

describe("tierFromAccountLevel", () => {
  it("maps levels", () => {
    expect(tierFromAccountLevel(0)).toBe("free")
    expect(tierFromAccountLevel(1)).toBe("premium")
    expect(tierFromAccountLevel(2)).toBe("vip")
    expect(tierFromAccountLevel(5)).toBe("vip")
  })
})

describe("resolveTier", () => {
  it("uses account_level without probing", async () => {
    const probe = vi.fn()
    expect(await resolveTier({ accountLevel: 2 }, probe)).toBe("vip")
    expect(probe).not.toHaveBeenCalled()
  })

  it("probes vip then premium", async () => {
    const vip = vi.fn(async (p: string) => p.includes("vip"))
    expect(await resolveTier({}, vip)).toBe("vip")

    const premium = vi.fn(async (p: string) => p.includes("premium"))
    expect(await resolveTier({}, premium)).toBe("premium")

    const none = vi.fn(async () => false)
    expect(await resolveTier({}, none)).toBe("free")
  })

  it("propagates errors (401/network) instead of returning free", async () => {
    const probe = vi.fn(async () => {
      throw { status: 401, message: "x", raw: null }
    })
    await expect(resolveTier({}, probe)).rejects.toMatchObject({ status: 401 })
  })
})
