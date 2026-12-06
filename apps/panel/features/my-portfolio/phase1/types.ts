export type Phase1Holding = {
  asset: string
  total_quantity: number
  average_cost: number
  current_price: number
  market_value_irr: number
  unrealized_pnl_irr: number
  unrealized_pnl_percent: number
  realized_pnl_irr: number
}

export type Phase1Data = {
  portfolio_id?: string | number
  total_value_irr?: number
  total_value_usd?: number
  cash_irr?: number
  /** Optional; may be absent — never invent via client FX. TODO(backend) */
  cash_usd?: number
  total_realized_pnl_irr?: number
  total_unrealized_pnl_irr?: number
  holdings?: Phase1Holding[]
  usd_irr_rate_used?: number
  usdt_as_of_date?: string
  usdt_source?: string
  historical_usd_days_count?: number
  current_prices?: unknown
  asset_currencies?: unknown
  [key: string]: unknown
}

export type Phase1Response = {
  last_synced_at?: string
  data?: Phase1Data
  // Some APIs may flatten — keep loose fallbacks
  [key: string]: unknown
}
