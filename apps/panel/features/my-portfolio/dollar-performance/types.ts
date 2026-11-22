export type PerformanceRange = "1M" | "3M" | "6M" | "1Y" | "ALL"

export type MarkerKind = "buy" | "sell" | "deposit" | "withdraw"

export type ChartTradeRow = {
  asset: string
  type: "buy" | "sell"
  sharePercent: number
  amountAfter: string
}

export type ChartPoint = {
  label: string
  /** Return % vs period start */
  value: number
  volume: number
}

export type ChartMarker = {
  index: number
  kind: MarkerKind
  datetime: string
  trades: readonly ChartTradeRow[]
}

export type GrowthTone = "gain" | "neutral" | "info"

export type GrowthDirection = {
  label: string
  value: string
  tone: GrowthTone
}

export type PortfolioStatusContent = {
  direction: GrowthDirection
  recommendation: string
  checks: readonly SummaryCheck[]
}

export type KeyLevelKind = "support" | "resistance"

export type KeyLevel = {
  id: string
  label: string
  dollar: string
  distance: string
  kind: KeyLevelKind
}

export type CompareAsset = {
  id: string
  label: string
  /** Relative performance phrase without the period clause */
  relativeText: string
  /** True when the reference asset beat the portfolio in the period */
  beatsPortfolio: boolean
}

export type SummaryCheck = {
  id: string
  label: string
  value: string
}
