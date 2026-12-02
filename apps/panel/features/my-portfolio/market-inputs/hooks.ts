"use client"

import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { getAssetLabel } from "@/lib/asset-labels"
import { queryKeys } from "@/lib/api/query-keys"
import { getMarketInputs } from "./api"
import type { SupportedAsset } from "./types"

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() && !Number.isNaN(Number(value))) {
    return Number(value)
  }
  return null
}

function extractUsdIrr(data: Record<string, unknown>): number | null {
  const candidates = [
    data.usd_irr_rate,
    data.usd_irr,
    data.usdt_irr,
    data.USD_IRR,
    (data.rates as Record<string, unknown> | undefined)?.usd_irr,
  ]
  for (const c of candidates) {
    const n = asNumber(c)
    if (n !== null) return n
  }
  return null
}

function extractPrices(
  data: Record<string, unknown>
): Record<string, number> {
  const out: Record<string, number> = {}
  const bags = [
    data.prices,
    data.live_prices,
    data.current_prices,
    data.assets,
  ]

  for (const bag of bags) {
    if (!bag || typeof bag !== "object" || Array.isArray(bag)) continue
    for (const [key, value] of Object.entries(bag as Record<string, unknown>)) {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const price =
          asNumber((value as Record<string, unknown>).price) ??
          asNumber((value as Record<string, unknown>).price_per_unit)
        if (price !== null) out[key] = price
      } else {
        const price = asNumber(value)
        if (price !== null) out[key] = price
      }
    }
  }

  const currencies = data.asset_currencies ?? data.supported_assets
  if (Array.isArray(currencies)) {
    for (const item of currencies) {
      if (typeof item === "string") {
        if (!(item in out)) out[item] = out[item] ?? 0
      } else if (item && typeof item === "object") {
        const rec = item as Record<string, unknown>
        const symbol =
          (typeof rec.symbol === "string" && rec.symbol) ||
          (typeof rec.asset === "string" && rec.asset) ||
          null
        if (!symbol) continue
        const price =
          asNumber(rec.price) ?? asNumber(rec.price_per_unit) ?? out[symbol]
        if (price !== undefined && price !== null) out[symbol] = price
        else if (!(symbol in out)) out[symbol] = 0
      }
    }
  }

  return out
}

export function useMarketInputs() {
  return useQuery({
    queryKey: queryKeys.portfolio.marketInputs(),
    queryFn: getMarketInputs,
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  })
}

export function useSupportedAssets(): SupportedAsset[] {
  const { data } = useMarketInputs()
  return useMemo(() => {
    if (!data) return []
    const prices = extractPrices(data)
    return Object.entries(prices).map(([symbol, price]) => ({
      symbol,
      label: getAssetLabel(symbol),
      price: price || null,
    }))
  }, [data])
}

export function useUsdIrrRate(): number | null {
  const { data } = useMarketInputs()
  if (!data) return null
  return extractUsdIrr(data)
}
