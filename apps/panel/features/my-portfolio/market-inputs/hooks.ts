"use client"

import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { getAssetLabel } from "@/lib/asset-labels"
import { queryKeys } from "@/lib/api/query-keys"
import { getMarketInputs } from "./api"
import type { AssetCurrency, SupportedAsset } from "./types"

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() && !Number.isNaN(Number(value))) {
    return Number(value)
  }
  return null
}

function asCurrency(value: unknown): AssetCurrency {
  if (typeof value === "string" && value.toUpperCase() === "USD") return "USD"
  return "TOMAN"
}

export function extractUsdIrrRate(
  data: Record<string, unknown> | undefined
): number | null {
  if (!data) return null
  const candidates = [
    data.current_usd_irr_rate,
    data.usd_irr_rate,
    data.usd_irr,
    data.usdt_irr,
  ]
  for (const c of candidates) {
    const n = asNumber(c)
    if (n !== null) return n
  }
  return null
}

export function extractPrices(
  data: Record<string, unknown>
): Record<string, number> {
  const out: Record<string, number> = {}
  const bag = data.current_prices ?? data.prices ?? data.live_prices
  if (bag && typeof bag === "object" && !Array.isArray(bag)) {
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
  return out
}

export function extractAssetCurrencies(
  data: Record<string, unknown>
): Record<string, AssetCurrency> {
  const out: Record<string, AssetCurrency> = {}
  const bag = data.asset_currencies
  if (bag && typeof bag === "object" && !Array.isArray(bag)) {
    for (const [key, value] of Object.entries(bag as Record<string, unknown>)) {
      out[key] = asCurrency(value)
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
    const record = data as Record<string, unknown>
    const prices = extractPrices(record)
    const currencies = extractAssetCurrencies(record)
    const symbols = new Set([
      ...Object.keys(prices),
      ...Object.keys(currencies),
    ])
    return [...symbols].map((symbol) => ({
      symbol,
      label: getAssetLabel(symbol),
      price: prices[symbol] ?? null,
      currency: currencies[symbol] ?? "TOMAN",
    }))
  }, [data])
}

export function useUsdIrrRate(): number | null {
  const { data } = useMarketInputs()
  return extractUsdIrrRate(data as Record<string, unknown> | undefined)
}

export function useAssetCurrency(symbol: string | undefined): AssetCurrency {
  const assets = useSupportedAssets()
  if (!symbol) return "TOMAN"
  return assets.find((a) => a.symbol === symbol)?.currency ?? "TOMAN"
}
