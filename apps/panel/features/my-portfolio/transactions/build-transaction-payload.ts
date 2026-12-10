/**
 * THE ONLY place that builds POST /api/portfolio/transactions/ bodies
 * (API-Contract.md §8, gap G3).
 *
 * Rules:
 *  - buy/sell : transaction_type, asset, quantity, price_per_unit,
 *               transaction_date, notes (+ optional currency fields).
 *    `total_amount` is NOT sent — the backend calculates it, and computing it on
 *    the client would be a currency conversion for USD assets.
 *    TODO(backend G3): add `total_amount` ONLY if the backend answers 400
 *    asking for it.
 *  - deposit/withdraw : transaction_type, total_amount, transaction_date, notes.
 *    No asset / quantity / price_per_unit / currency fields.
 *  - Prices are the raw user numbers: never multiplied or divided here.
 */

/**
 * TODO(backend G3): the "currency / Toman golden rule" document requires
 * `currency_input` + `usd_rate_at_transaction_date` for buy/sell, but the
 * contract body does not list them. Flip to `false` if the backend rejects them.
 */
export const SEND_CURRENCY_FIELDS = true

export type CurrencyInput = "TOMAN" | "USD"

export type TradeTransactionInput = {
  transaction_type: "buy" | "sell"
  /**
   * Symbol EXACTLY as returned by market-inputs (keys of `current_prices` /
   * `asset_currencies`). Never pass the output of `normalizeGoldSymbol`
   * (label lookup only).
   */
  asset: string
  quantity: number
  price_per_unit: number
  currency_input: CurrencyInput
  /**
   * `current_usd_irr_rate` from market-inputs, exactly as shown to the user.
   * Never computed on the client.
   */
  usd_rate_at_transaction_date: number | null
  transaction_date: string
  notes?: string
}

export type CashTransactionInput = {
  transaction_type: "deposit" | "withdraw"
  total_amount: number
  transaction_date: string
  notes?: string
}

export type TransactionPayloadInput = TradeTransactionInput | CashTransactionInput

export type TradeTransactionPayload = {
  transaction_type: "buy" | "sell"
  asset: string
  quantity: number
  price_per_unit: number
  transaction_date: string
  notes: string
  currency_input?: CurrencyInput
  usd_rate_at_transaction_date?: number
}

export type CashTransactionPayload = {
  transaction_type: "deposit" | "withdraw"
  total_amount: number
  transaction_date: string
  notes: string
}

export type TransactionPayload = TradeTransactionPayload | CashTransactionPayload

export function isCashInput(
  input: TransactionPayloadInput
): input is CashTransactionInput {
  return input.transaction_type === "deposit" || input.transaction_type === "withdraw"
}

export function buildTransactionPayload(
  input: CashTransactionInput,
  options?: { sendCurrencyFields?: boolean }
): CashTransactionPayload
export function buildTransactionPayload(
  input: TradeTransactionInput,
  options?: { sendCurrencyFields?: boolean }
): TradeTransactionPayload
export function buildTransactionPayload(
  input: TransactionPayloadInput,
  options?: { sendCurrencyFields?: boolean }
): TransactionPayload
export function buildTransactionPayload(
  input: TransactionPayloadInput,
  options: { sendCurrencyFields?: boolean } = {}
): TransactionPayload {
  const sendCurrencyFields = options.sendCurrencyFields ?? SEND_CURRENCY_FIELDS
  const notes = input.notes ?? ""

  if (isCashInput(input)) {
    return {
      transaction_type: input.transaction_type,
      total_amount: input.total_amount,
      transaction_date: input.transaction_date,
      notes,
    }
  }

  const payload: TradeTransactionPayload = {
    transaction_type: input.transaction_type,
    asset: input.asset,
    quantity: input.quantity,
    price_per_unit: input.price_per_unit,
    transaction_date: input.transaction_date,
    notes,
  }

  if (sendCurrencyFields) {
    payload.currency_input = input.currency_input
    if (input.usd_rate_at_transaction_date != null) {
      payload.usd_rate_at_transaction_date = input.usd_rate_at_transaction_date
    }
  }

  return payload
}
