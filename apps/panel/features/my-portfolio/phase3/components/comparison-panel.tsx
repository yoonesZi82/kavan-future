"use client"

import dynamic from "next/dynamic"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import type { AvailableAsset, Phase3Comparison } from "../types"
import { AssetSelect } from "./asset-select"
import { ComparisonSummaryCard } from "./comparison-summary"

const ComparisonChart = dynamic(
  () => import("./comparison-chart").then((m) => m.ComparisonChart),
  {
    ssr: false,
    loading: () => <div className="h-64 animate-pulse rounded-xl bg-muted" />,
  }
)

type Props = {
  comparison: Phase3Comparison | undefined
  availableAssets: AvailableAsset[]
  comparisonAsset: string
  onComparisonAssetChange: (symbol: string) => void
  isError: boolean
  error: unknown
  isFetching: boolean
  onRetry: () => void
  /** When true, comparison section omitted (comparison_asset=none). */
  disabled: boolean
}

export function ComparisonPanel({
  comparison,
  availableAssets,
  comparisonAsset,
  onComparisonAssetChange,
  isError,
  error,
  isFetching,
  onRetry,
  disabled,
}: Props) {
  return (
    <section className="space-y-3" aria-label="مقایسه با بنچمارک">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">مقایسه عملکرد</h2>
        <AssetSelect
          assets={availableAssets}
          value={comparisonAsset}
          onChange={onComparisonAssetChange}
          disabled={isFetching}
        />
      </div>

      {isError ? (
        <QueryErrorState
          error={error}
          titleOverride="مقایسه بارگذاری نشد"
          isRetrying={isFetching}
          onRetry={onRetry}
        />
      ) : null}

      {disabled ? (
        <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          مقایسه غیرفعال است.
        </p>
      ) : !isError ? (
        <>
          <ComparisonChart
            series={comparison?.series}
            assetName={comparison?.asset_name}
          />
          <ComparisonSummaryCard
            summary={comparison?.summary}
            assetName={comparison?.asset_name}
          />
        </>
      ) : null}
    </section>
  )
}
