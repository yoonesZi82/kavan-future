import { describe, expect, it } from "vitest"
import { buildTransactionPayload } from "./build-transaction-payload"

describe("buildTransactionPayload", () => {
  const trade = {
    transaction_type: "buy" as const,
    asset: "BTC",
    quantity: 0.002,
    price_per_unit: 86000,
    currency_input: "USD" as const,
    usd_rate_at_transaction_date: 60000,
    transaction_date: "2026-08-15",
  }

  it("sends the raw price, never total_amount, for buy/sell", () => {
    const payload = buildTransactionPayload(trade)
    expect(payload).toEqual({
      transaction_type: "buy",
      asset: "BTC",
      quantity: 0.002,
      price_per_unit: 86000,
      transaction_date: "2026-08-15",
      notes: "",
      currency_input: "USD",
      usd_rate_at_transaction_date: 60000,
    })
    expect(payload).not.toHaveProperty("total_amount")
  })

  it("omits currency fields when the flag is off", () => {
    const payload = buildTransactionPayload(trade, { sendCurrencyFields: false })
    expect(payload).not.toHaveProperty("currency_input")
    expect(payload).not.toHaveProperty("usd_rate_at_transaction_date")
  })

  it("passes the asset symbol through untouched (no alias normalization)", () => {
    const payload = buildTransactionPayload({
      ...trade,
      transaction_type: "sell",
      asset: "GERAM18",
      currency_input: "TOMAN",
      price_per_unit: 4_500_000,
    })
    expect(payload).toMatchObject({ asset: "GERAM18", price_per_unit: 4_500_000 })
  })

  it("deposit/withdraw carry only type, total_amount, date, notes", () => {
    const payload = buildTransactionPayload({
      transaction_type: "deposit",
      total_amount: 10_000_000,
      transaction_date: "2026-12-09",
    })
    expect(payload).toEqual({
      transaction_type: "deposit",
      total_amount: 10_000_000,
      transaction_date: "2026-12-09",
      notes: "",
    })
  })
})
