"use client"

import { QueryErrorState } from "@/components/feedback/query-error-state"
import { formatToman, formatUsd } from "@/lib/format"
import { useMarketInputs, useSupportedAssets } from "../hooks"

export function MarketTicker() {
  const { isLoading, isError, error, refetch, isFetching } = useMarketInputs()
  const assets = useSupportedAssets()

  if (isLoading) {
    return (
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-10 w-28 animate-pulse rounded-lg bg-muted"
          />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <QueryErrorState
        variant="compact"
        error={error}
        titleOverride="قیمت‌های زنده در دسترس نیست"
        isRetrying={isFetching}
        onRetry={() => void refetch()}
      />
    )
  }

  if (assets.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">قیمت زنده‌ای موجود نیست.</p>
    )
  }

  return (
    <div
      className="flex gap-3 overflow-x-auto pb-1"
      aria-busy={isFetching}
      aria-label="قیمت‌های زنده بازار"
    >
      {assets.map((asset) => (
        <div
          key={asset.symbol}
          className="min-w-[7.5rem] shrink-0 rounded-lg border bg-card px-3 py-2"
        >
          <p className="text-xs text-muted-foreground">{asset.label}</p>
          <p className="text-sm font-semibold tabular-nums">
            {asset.currency === "USD"
              ? formatUsd(asset.price)
              : formatToman(asset.price)}
          </p>
        </div>
      ))}
    </div>
  )
}
