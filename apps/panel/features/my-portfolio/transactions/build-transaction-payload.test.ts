import { describe, expect, it } from "vitest"
import { buildTransactionPayload } from "./build-transaction-payload"

describe("buildTransactionPayload", () => {
  it("sends raw price without FX conversion", () => {
    const payload = buildTransactionPayload({
      asset: "BTC",
      transaction_type: "buy",
      quantity: 0.002,
      price_per_unit: 86000,
      currency_input: "USD",
      usd_rate_at_transaction_date: 60000,
      transaction_date: "2026-08-15",
    })
    expect(payload).toEqual({
      asset: "BTC",
      transaction_type: "buy",
      quantity: 0.002,
      price_per_unit: 86000,
      currency_input: "USD",
      usd_rate_at_transaction_date: 60000,
      transaction_date: "2026-08-15",
    })
  })

  it("keeps TOMAN currency_input as-is", () => {
    const payload = buildTransactionPayload({
      asset: "XAU_18K",
      transaction_type: "sell",
      quantity: 1,
      price_per_unit: 4_500_000,
      currency_input: "TOMAN",
      usd_rate_at_transaction_date: 60000,
      transaction_date: "2026-01-01",
    })
    expect(payload.currency_input).toBe("TOMAN")
    expect(payload.price_per_unit).toBe(4_500_000)
  })
})
