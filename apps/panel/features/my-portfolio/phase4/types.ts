/** Phase-4 daily changes. Auth/errors undocumented. TODO(backend) */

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

export type Phase4Data = {
  portfolio_id?: string | number
  as_of_date?: string
  usdt_source?: string
  usdt_as_of_date?: string
  portfolio?: Phase4PortfolioChange
  usd_rate?: Phase4UsdRateChange
  [key: string]: unknown
}

export type Phase4Response = {
  last_synced_at?: string
  data?: Phase4Data
  [key: string]: unknown
}
