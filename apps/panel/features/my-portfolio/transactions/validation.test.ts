import { describe, expect, it } from "vitest"
import { validateCash, validatePrice } from "./validation"
import { buildTransactionPayload } from "./build-transaction-payload"

describe("validatePrice", () => {
  it("TOMAN 45_000_000 vs 4_500_000 -> too high", () => {
    const r = validatePrice({
      currency: "TOMAN",
      enteredPrice: 45_000_000,
      marketPriceToman: 4_500_000,
      marketPriceUsd: null,
      usdRate: null,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("TOMAN_TOO_HIGH")
  })

  it("TOMAN 450_000 vs 4_500_000 -> too low", () => {
    const r = validatePrice({
      currency: "TOMAN",
      enteredPrice: 450_000,
      marketPriceToman: 4_500_000,
      marketPriceUsd: null,
      usdRate: null,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("TOMAN_TOO_LOW")
  })

  it("USD 860_000 vs 86_000 -> too high", () => {
    const r = validatePrice({
      currency: "USD",
      enteredPrice: 860_000,
      marketPriceToman: null,
      marketPriceUsd: 86_000,
      usdRate: 60_000,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("USD_TOO_HIGH")
  })

  it("USD 5_160_000_000 looks like toman", () => {
    const r = validatePrice({
      currency: "USD",
      enteredPrice: 5_160_000_000,
      marketPriceToman: null,
      marketPriceUsd: 86_000,
      usdRate: 60_000,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(r.code).toBe("USD_LOOKS_LIKE_TOMAN")
      expect(r.canSwitchToToman).toBe(true)
    }
  })

  it("valid toman price ok", () => {
    const r = validatePrice({
      currency: "TOMAN",
      enteredPrice: 4_500_000,
      marketPriceToman: 4_500_000,
      marketPriceUsd: null,
      usdRate: null,
    })
    expect(r.ok).toBe(true)
  })
})

describe("validateCash", () => {
  it("insufficient cash on buy", () => {
    const r = validateCash({
      transactionType: "buy",
      currency: "TOMAN",
      pricePerUnit: 1_000_000,
      quantity: 10,
      cashIrr: 5_000_000,
      usdRate: null,
    })
    expect(r.ok).toBe(false)
  })
})

describe("buildTransactionPayload", () => {
  it("emits exact JSON shape", () => {
    expect(
      buildTransactionPayload({
        asset: "BTC",
        transaction_type: "buy",
        quantity: 0.002,
        price_per_unit: 86000,
        currency_input: "USD",
        usd_rate_at_transaction_date: 60000,
        transaction_date: "2026-08-15",
      })
    ).toEqual({
      asset: "BTC",
      transaction_type: "buy",
      quantity: 0.002,
      price_per_unit: 86000,
      currency_input: "USD",
      usd_rate_at_transaction_date: 60000,
      transaction_date: "2026-08-15",
      notes: "",
    })
  })
})
