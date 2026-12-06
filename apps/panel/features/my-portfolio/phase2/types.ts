/** Phase-2 response — inner shapes partially undocumented. TODO(backend) */

export type Phase2Alert = {
  alert_type?: string
  message?: string
  started_at?: string
  metadata?: unknown
}

export type HoldingsBreakdownItem = {
  asset?: string
  label?: string
  value?: number
  percent?: number
  weight_percent?: number
  [key: string]: unknown
}

export type Phase2LatestSnapshot = {
  date?: string
  value_irr?: number
  value_usd?: number
  cash_irr?: number
  capital_flow_irr?: number | null
  capital_flow_usd?: number | null
  twr_daily?: number
  twr_cumulative?: number
  realized_pnl_irr?: number
  unrealized_pnl_irr?: number
  usd_irr_rate?: number
  holdings_breakdown?: HoldingsBreakdownItem[]
  [key: string]: unknown
}

export type TwrMarker = {
  date?: string
  type?: string
  asset?: string
  trade_weight_percent?: number
  asset_weight_after_trade?: number
  transaction_id?: string | number
  [key: string]: unknown
}

export type TwrChart = {
  series?: { date: string; twr_percent: number }[]
  markers?: TwrMarker[]
  summary?: {
    start_twr_percent?: number
    end_twr_percent?: number
    period_return_percent?: number
    max_twr_percent?: number
    min_twr_percent?: number
  }
}

export type ValueChart = {
  period?: string
  currency?: string
  series?: { date: string; value: number }[]
}

export type Phase2Statistics = {
  win_days?: number
  lose_days?: number
  max_drawdown_percent?: number
}

export type MonthlyComparison = {
  change_usd?: number
  change_percent?: number
  message?: string
}

export type Phase2History = {
  period?: string
  start_date?: string
  end_date?: string
  days_count?: number
  snapshots?: unknown[]
}

export type Phase2Metadata = {
  portfolio_id?: string | number
  as_of_date?: string
  period?: string
  currency?: string
  usdt_source?: string
  usdt_as_of_date?: string
  usd_irr_rate_used?: number
  backfilled_days?: number
  [key: string]: unknown
}

export type Phase2Data = {
  metadata?: Phase2Metadata
  latest_snapshot?: Phase2LatestSnapshot
  alerts?: Phase2Alert[]
  monthly_comparison?: MonthlyComparison
  history?: Phase2History
  twr_chart?: TwrChart
  value_chart?: ValueChart
  holdings_evolution?: {
    evolution_by_date?: Record<string, Record<string, number>> | unknown
    [key: string]: unknown
  }
  statistics?: Phase2Statistics
  transactions?: unknown[]
  trade_impact?: unknown
  [key: string]: unknown
}

export type Phase2Response = {
  last_synced_at?: string
  data?: Phase2Data
  [key: string]: unknown
}
