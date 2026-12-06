export type AssetCurrency = "TOMAN" | "USD"

export type SupportedAsset = {
  symbol: string
  label: string
  price: number | null
  currency: AssetCurrency
}

/** Documented market-inputs fields; tighten after inspect. */
export type MarketInputsResponse = {
  usdt_source?: string
  usdt_as_of_date?: string
  current_usd_irr_rate?: number
  historical_usd_days_count?: number
  current_prices?: Record<string, number> | Record<string, unknown>
  asset_currencies?: Record<string, AssetCurrency | string>
  [key: string]: unknown
}
