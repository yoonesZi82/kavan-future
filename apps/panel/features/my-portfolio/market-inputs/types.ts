export type SupportedAsset = {
  symbol: string
  label: string
  price: number | null
}

/** Exact shape undocumented — keep loose + narrow what we need. TODO(backend) */
export type MarketInputsResponse = Record<string, unknown>
