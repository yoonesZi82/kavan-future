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

export type Phase1IrrView = {
  cash_irr?: number
  pnl_amount_irr?: number
  pnl_percent_irr?: number
  total_value_irr?: number
  total_invested_irr?: number
  total_realized_pnl_irr?: number
  total_unrealized_pnl_irr?: number
}

export type Phase1UsdView = {
  cash_usd?: number
  pnl_amount_usd?: number
  pnl_percent_usd?: number
  total_value_usd?: number
  total_invested_usd?: number
  total_realized_pnl_usd?: number
  total_unrealized_pnl_usd?: number
}

export type Phase1TwrPoint = {
  date: string
  twr_daily?: number
  value_irr?: number
  value_usd?: number
  twr_cumulative?: number
  capital_flow_usd?: number
}

export type Phase1AssetShare = {
  asset: string
  share_percent: number
  market_value_irr?: number
}

export type Phase1AssetCounts = {
  losing_count?: number
  neutral_count?: number
  profitable_count?: number
  total_assets_count?: number
}

export type Phase1Data = {
  /** Current backend shape: the totals live inside these two views. */
  irr_view?: Phase1IrrView
  usd_view?: Phase1UsdView
  twr?: { twr_series?: Phase1TwrPoint[]; twr_percent?: number; [key: string]: unknown }
  asset_counts?: Phase1AssetCounts
  asset_shares?: Phase1AssetShare[]
  /** Convenience copies filled by `normalizePhase1Data` from the views. */
  pnl_amount_irr?: number
  pnl_percent_irr?: number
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
