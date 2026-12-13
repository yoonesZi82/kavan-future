/** Phase-4 daily changes. */

export type Phase4PortfolioChange = {
  current_value_usd?: number | null
  yesterday_value_usd?: number | null
  change_percent?: number | null
}

export type Phase4UsdRateChange = {
  current_rate?: number | null
  yesterday_rate?: number | null
  change_percent?: number | null
}

export type Phase4ChangeDirection = "up" | "down" | "neutral" | string

/** One asset's day-over-day price move (prices are Toman as returned). */
export type Phase4AssetDailyChange = {
  symbol: string
  source?: string
  as_of_date?: string
  current_price?: number | null
  previous_price?: number | null
  change_amount?: number | null
  change_percent?: number | null
  direction?: Phase4ChangeDirection | null
}

export type Phase4Data = {
  portfolio_id?: string | number
  as_of_date?: string
  usdt_source?: string
  usdt_as_of_date?: string
  geram18_source?: string
  geram18_as_of_date?: string
  asset_sources?: Record<string, string>
  /** Duplicate of assets_daily_changes.XAU_18K — do not render as its own row. */
  geram18_daily_change?: Phase4AssetDailyChange
  assets_daily_changes?: Record<string, Phase4AssetDailyChange>
  portfolio?: Phase4PortfolioChange
  /** Duplicate of assets_daily_changes.USDT rate — do not render as its own row. */
  usd_rate?: Phase4UsdRateChange
}

export type Phase4Response = {
  last_synced_at?: string
  data?: Phase4Data
}
