/**
 * TODO(backend): confirm field names (prose used input_currency; JSON example uses currency_input).
 */
export const TRANSACTION_FIELD_MAP = {
  asset: "asset",
  transaction_type: "transaction_type",
  quantity: "quantity",
  price_per_unit: "price_per_unit",
  currency_input: "currency_input",
  usd_rate_at_transaction_date: "usd_rate_at_transaction_date",
  transaction_date: "transaction_date",
} as const

export type TransactionPayloadInput = {
  asset: string
  transaction_type: "buy" | "sell" | "deposit" | "withdraw"
  quantity: number
  price_per_unit: number
  currency_input: "TOMAN" | "USD"
  usd_rate_at_transaction_date: number
  transaction_date: string
}

export type TransactionPayload = {
  asset: string
  transaction_type: string
  quantity: number
  price_per_unit: number
  currency_input: "TOMAN" | "USD"
  usd_rate_at_transaction_date: number
  transaction_date: string
}

/** Build POST body — raw user number, never multiply/divide price. */
export function buildTransactionPayload(
  input: TransactionPayloadInput
): TransactionPayload {
  return {
    asset: input.asset,
    transaction_type: input.transaction_type,
    quantity: input.quantity,
    price_per_unit: input.price_per_unit,
    currency_input: input.currency_input,
    usd_rate_at_transaction_date: input.usd_rate_at_transaction_date,
    transaction_date: input.transaction_date,
  }
}
