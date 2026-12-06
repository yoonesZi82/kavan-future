export type TransactionType = "deposit" | "withdraw" | "buy" | "sell"

export type PortfolioTransaction = {
  id: string | number
  transaction_type: TransactionType
  asset?: string | null
  quantity?: number | null
  price_per_unit?: number | null
  total_amount?: number | null
  transaction_date?: string | null
  notes?: string | null
}

export type TransactionsResponse = {
  transactions?: PortfolioTransaction[]
  [key: string]: unknown
}

export type CreateTransactionBody =
  | {
      transaction_type: "deposit" | "withdraw"
      total_amount: number
      transaction_date?: string
      notes?: string
    }
  | {
      transaction_type: "buy" | "sell"
      asset: string
      quantity: number
      price_per_unit: number
      currency_input?: "TOMAN" | "USD"
      usd_rate_at_transaction_date?: number
      total_amount?: number
      transaction_date?: string
      notes?: string
    }

export type CreateTransactionResponse = {
  message?: string
  transaction?: PortfolioTransaction
  phase1?: unknown
  phase2_sync?: unknown
  sync_2phase?: unknown
  [key: string]: unknown
}
