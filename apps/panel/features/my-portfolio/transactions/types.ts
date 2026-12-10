import type {
  CashTransactionPayload,
  TradeTransactionPayload,
} from "./build-transaction-payload"

export type TransactionType = "deposit" | "withdraw" | "buy" | "sell"

/** API-Contract §8. deposit/withdraw: asset/quantity/price_per_unit are null. */
export type PortfolioTransaction = {
  id: number
  transaction_type: TransactionType
  asset?: string | null
  quantity?: number | null
  price_per_unit?: number | null
  total_amount?: number | null
  is_capital_flow?: boolean
  transaction_date?: string | null
  notes?: string | null
}

export type TransactionsResponse = {
  portfolio_id?: number
  transactions?: PortfolioTransaction[]
  [key: string]: unknown
}

/** Built ONLY by `buildTransactionPayload`. */
export type CreateTransactionBody = CashTransactionPayload | TradeTransactionPayload

export type CreateTransactionResponse = {
  message?: string
  transaction?: PortfolioTransaction
  phase1?: unknown
  /** Sync flag (contract name). Inner shape UNKNOWN (G5). */
  phase2_sync?: unknown
  [key: string]: unknown
}
