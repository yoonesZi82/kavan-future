/** TODO(backend): confirm exact field names / aliases */

export type TradeImpactChartPoint = {
  date?: string
  twr_percent?: number
  is_trade_day?: boolean
  /** alias observed in some docs */
  day_trade_is?: boolean
}

export type TradeImpactResponse = {
  transaction_id?: string | number
  transaction_date?: string
  transaction_type?: string
  asset?: string
  window?: { start_date?: string; end_date?: string }
  chart_data?: TradeImpactChartPoint[]
  twr_summary?: {
    twr_before?: number
    twr_after?: number
    difference?: number
    message?: string
  }
  impact_analysis?: {
    trade_weight_percent?: number
    asset_weight_after_trade_percent?: number
    impact_on_portfolio_percent?: number
    weight_message?: string
    asset_weight_message?: string
    impact_message?: string
  }
  [key: string]: unknown
}

export function isTradeDay(point: TradeImpactChartPoint): boolean {
  return point.is_trade_day === true || point.day_trade_is === true
}
