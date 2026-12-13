"use client"

import { Suspense, useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import {
  unwrapPhase1,
  usePortfolioPhase1,
} from "@/features/my-portfolio/phase1/hooks"
import {
  usePortfolioPhase2,
} from "@/features/my-portfolio/phase2/hooks"
import { unwrapPhase2 } from "@/features/my-portfolio/phase2/unwrap"
import {
  usePortfolioPhase3,
} from "@/features/my-portfolio/phase3/hooks"
import { unwrapPhase3 } from "@/features/my-portfolio/phase3/unwrap"
import { toPhase3Period } from "@/features/my-portfolio/phase3/period"
import type { AvailableAsset } from "@/features/my-portfolio/phase3/types"
import { CrisisPanel } from "./components/crisis-panel"
import { DollarPerformanceChart } from "./components/dollar-performance-chart"
import { KeyLevelsPanel } from "./components/key-levels-panel"
import { PerformanceHeader } from "./components/performance-header"
import { PerformanceSummary } from "./components/performance-summary"
import { PortfolioStatusPanel } from "./components/portfolio-status-panel"
import { RiskComparePanel } from "./components/risk-compare-panel"
import {
  chartMarkersFromTwr,
  chartPointsFromPhase1Twr,
  chartPointsFromTwr,
  compareAssetsFromPhase3,
  crisisMessageFromSignals,
  drawdownFromSources,
  keyLevelsFromAnalysis,
  periodReturnsFromPhase1,
  riskLabelsFromSignals,
  statusFromAnalysis,
  summaryTextFromAnalysis,
} from "./map-performance"
import type { PerformanceRange } from "./types"

const RANGE_SET = new Set<PerformanceRange>(["1M", "3M", "6M", "1Y", "ALL"])

function parseRange(raw: string | null): PerformanceRange {
  if (raw && RANGE_SET.has(raw as PerformanceRange)) {
    return raw as PerformanceRange
  }
  return "3M"
}

function DollarPerformanceGridInner() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const range = parseRange(searchParams.get("period"))
  const comparisonAsset = searchParams.get("comparison_asset") || "USDT"

  const [localRange, setLocalRange] = useState<PerformanceRange>(range)

  // Keep local range in sync when the URL changes (e.g. back/forward).
  const activeRange = searchParams.get("period")
    ? range
    : localRange

  function setRange(next: PerformanceRange) {
    setLocalRange(next)
    const params = new URLSearchParams(searchParams.toString())
    params.set("period", next)
    params.set("currency", "USD")
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  function setComparison(symbol: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("comparison_asset", symbol)
    params.set("period", activeRange)
    params.set("currency", "USD")
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const phase2Params = useMemo(
    () => ({ period: activeRange, currency: "USD" as const }),
    [activeRange]
  )
  const phase3Params = useMemo(
    () => ({
      period: toPhase3Period(activeRange),
      comparison_asset: comparisonAsset,
    }),
    [activeRange, comparisonAsset]
  )

  const liveQuery = usePortfolioPhase1()
  const historyQuery = usePortfolioPhase2(phase2Params)
  const analysisQuery = usePortfolioPhase3(phase3Params)

  const live = unwrapPhase1(liveQuery.data)
  const history = unwrapPhase2(historyQuery.data)
  const analysis = unwrapPhase3(analysisQuery.data)

  const chartPoints =
    chartPointsFromTwr(history.data.twr_chart) ??
    chartPointsFromPhase1Twr(live.data)
  const chartMarkers = chartMarkersFromTwr(history.data.twr_chart, chartPoints)
  const chartIsFake = !chartPoints

  const status = statusFromAnalysis(analysis.data.twr_analysis)
  const currentUsd =
    typeof live.data.total_value_usd === "number"
      ? live.data.total_value_usd
      : null
  const keyLevels = keyLevelsFromAnalysis(
    analysis.data.twr_analysis,
    currentUsd
  )
  // `null` = quiet (real API, no alert); `undefined` = fall back to mock.
  const crisisMessage = analysisQuery.isError
    ? undefined
    : analysisQuery.isSuccess || analysisQuery.data
      ? crisisMessageFromSignals(analysis.data.signals)
      : null

  const drawdown = drawdownFromSources(
    analysis.data.signals,
    history.data.statistics
  )
  const availableAssets = Array.isArray(analysis.data.available_assets)
    ? (analysis.data.available_assets as AvailableAsset[])
    : undefined
  const compareAssets = compareAssetsFromPhase3(
    availableAssets,
    analysis.data.comparison
  )
  const riskLabels = riskLabelsFromSignals(analysis.data.signals)
  const periodReturns = periodReturnsFromPhase1(live.data)
  const summaryText = summaryTextFromAnalysis(analysis.data.twr_analysis)

  const hardFail =
    liveQuery.isError && historyQuery.isError && analysisQuery.isError

  if (hardFail) {
    return (
      <div className="space-y-3">
        <PerformanceHeader />
        <QueryErrorState
          error={historyQuery.error ?? liveQuery.error ?? analysisQuery.error}
          titleOverride="عملکرد سبد بارگذاری نشد"
          isRetrying={
            liveQuery.isFetching ||
            historyQuery.isFetching ||
            analysisQuery.isFetching
          }
          onRetry={() => {
            void liveQuery.refetch()
            void historyQuery.refetch()
            void analysisQuery.refetch()
          }}
        />
      </div>
    )
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 md:gap-3.5">
      <PerformanceHeader />

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <div className="flex min-w-0 flex-col gap-2.5">
          <DollarPerformanceChart
            range={activeRange}
            onRangeChange={setRange}
            points={chartPoints}
            markers={chartMarkers}
            isFake={chartIsFake}
            isLoading={historyQuery.isLoading && liveQuery.isLoading}
          />
          <CrisisPanel message={crisisMessage} />
          <PerformanceSummary text={summaryText} returns={periodReturns} />
        </div>

        <div className="flex min-w-0 flex-col gap-2.5">
          <PortfolioStatusPanel status={status} />
          <KeyLevelsPanel
            currentUsdLabel={
              keyLevels?.currentUsdLabel ??
              (currentUsd != null
                ? currentUsd.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })
                : null)
            }
            levels={keyLevels?.levels ?? null}
          />
          <RiskComparePanel
            range={activeRange}
            drawdownLabel={drawdown}
            compareAssets={compareAssets}
            riskBand={riskLabels?.band}
            riskCurrent={riskLabels?.current}
            comparisonAsset={comparisonAsset}
            onComparisonAssetChange={setComparison}
          />
        </div>
      </div>
    </div>
  )
}

export function DollarPerformanceGrid() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
    >
      <DollarPerformanceGridInner />
    </Suspense>
  )
}
