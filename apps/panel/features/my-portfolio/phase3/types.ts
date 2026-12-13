/** Phase-3 response — some inner shapes undocumented. TODO(backend) */

export type TwrDirection = "Neutral" | "Down" | "Up" | string
export type TwrPower = "Low" | "Medium" | "High" | string
export type TwrStructure = "Decelerating" | "Linear" | "Accelerating" | string

export type ColorHint = "green" | "orange" | "red" | "dark_red"

export type TwrCurrentLevels = {
  static_support?: number | null
  static_resistance?: number | null
  dynamic_support_value?: number | null
  dynamic_resistance_value?: number | null
  [key: string]: unknown
}

/** Shape of P1/P2/P3 undocumented. TODO(backend) */
export type TwrReferenceDates = {
  P1?: string
  P2?: string
  P3?: string
  [key: string]: unknown
}

/** Swing point shape undocumented. TODO(backend) */
export type TwrSwing = {
  date?: string
  twr_percent?: number
  value?: number
  [key: string]: unknown
}

export type TwrAnalysis = {
  insufficient_data?: boolean
  direction_3?: TwrDirection
  power_3?: TwrPower
  structure_3?: TwrStructure
  structure_message?: string
  return_3_percent?: number
  power_value_percent?: number
  reference_dates?: TwrReferenceDates
  current_levels?: TwrCurrentLevels
  swings?: TwrSwing[]
  [key: string]: unknown
}

export type CrisisSignal = {
  is_active?: boolean
  near_level?: string
  level_value?: number | null
  message?: string
  [key: string]: unknown
}

export type BreakoutSignal = {
  is_active?: boolean
  direction?: string
  level_type?: string
  level_value?: number | null
  message?: string
  [key: string]: unknown
}

export type RiskSignal = {
  drawdown_percent?: number | null
  risk_label?: string
  message?: string
  color_hint?: ColorHint | string
  /** prose alias — support defensively */
  hint_color?: ColorHint | string
  [key: string]: unknown
}

export type Phase3Signals = {
  crisis?: CrisisSignal
  breakout?: BreakoutSignal
  risk?: RiskSignal
  [key: string]: unknown
}

/** One day in `comparison.series` (phase3, confirmed shape). */
export type ComparisonSeriesPoint = {
  date: string
  portfolio_twr_percent: number
  asset_return_percent: number
}

export type ComparisonSummary = {
  portfolio_final_return_percent?: number
  asset_final_return_percent?: number
  difference_percent?: number
  better?: "portfolio" | "asset" | string
  message?: string
}

export type Phase3Comparison = {
  asset?: string
  asset_name?: string
  series?: ComparisonSeriesPoint[]
  summary?: ComparisonSummary
}

export type AvailableAsset = {
  symbol: string
  name: string
  [key: string]: unknown
}

export type AssetUsdReturn = {
  asset?: string
  toman_return_percent?: number
  usd_rate_change_percent?: number
  usd_return_percent?: number
  message?: string
  [key: string]: unknown
}

export type RealUsdReturns = {
  current_usd_rate?: number
  assets_usd_returns?: AssetUsdReturn[]
  [key: string]: unknown
}

export type Phase3Data = {
  portfolio_id?: string | number
  as_of_date?: string
  period?: string
  days_count?: number
  usdt_source?: string
  usdt_as_of_date?: string
  geram18_source?: string
  geram18_as_of_date?: string
  asset_sources?: Record<string, string>
  usd_irr_rate_used?: number
  geram18_price_used?: number
  benchmark_source?: string
  twr_analysis?: TwrAnalysis
  signals?: Phase3Signals
  comparison?: Phase3Comparison
  available_assets?: AvailableAsset[]
  real_usd_returns?: RealUsdReturns
}

export type Phase3Response = {
  last_synced_at?: string
  data?: Phase3Data
  [key: string]: unknown
}
