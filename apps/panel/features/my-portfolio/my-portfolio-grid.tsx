"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Card } from "@workspace/ui/components/card"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { toApiError } from "@/lib/api/errors"
import { queryKeys } from "@/lib/api/query-keys"
import { formatJalaliDate, formatToman } from "@/lib/format"
import { PortfolioHeader } from "@/features/my-portfolio/phase1/components/portfolio-header"
import { AlertsBox } from "@/features/my-portfolio/phase2/components/alerts-box"
import { PeriodCurrencyControls } from "@/features/my-portfolio/phase2/components/period-currency-controls"
import { MonthlyComparisonCard } from "@/features/my-portfolio/phase2/components/monthly-comparison-card"
import { StatisticsCards } from "@/features/my-portfolio/phase2/components/statistics-cards"
import {
  LazyAllocationAreaChart,
  LazyTwrChart,
} from "@/features/my-portfolio/phase2/components/lazy-charts"
import { getPortfolioPhase2 } from "@/features/my-portfolio/phase2/api"
import type { TwrMarker } from "@/features/my-portfolio/phase2/types"
import { ComparisonPanel } from "@/features/my-portfolio/phase3/components/comparison-panel"
import { RealUsdReturnsTable } from "@/features/my-portfolio/phase3/components/real-usd-returns-table"
import { normalizeTwrOverlays } from "@/features/my-portfolio/phase3/overlays"
import { getPortfolioPhase3 } from "@/features/my-portfolio/phase3/api"
import { AdminDebugPanel } from "@/features/my-portfolio/phase1/components/admin-debug-panel"
import { DailyChangeCards } from "@/features/my-portfolio/phase4/components/daily-change-cards"
import { resolveDailyChange } from "@/features/my-portfolio/phase4/resolve-daily-change"
import { TransactionsListSection } from "@/features/my-portfolio/transactions/components/transactions-list-section"
import {
  AddTransactionModal,
  EditTransactionModal,
  SellTransactionModal,
} from "@/features/my-portfolio/transactions/components/transaction-modal"
import { TradeImpactModal } from "@/features/my-portfolio/trade-impact/components/trade-impact-modal"
import { PortfolioComparisonSection } from "./components/portfolio-comparison-section"
import { AssetAllocationCard } from "./components/asset-allocation-card"
import { AssetTradesDialog } from "./components/asset-trades-dialog"
import { HoldingsCard } from "./components/holdings-card"
import { MoversPanel } from "./components/movers-panel"
import { PerformanceAnalysis } from "./components/performance-analysis"
import { PerformanceChart } from "./components/performance-chart"
import { PortfolioKpiCards } from "./components/portfolio-kpi-cards"
import { PortfolioStatusCard } from "./components/portfolio-status-card"
import type { Phase1Holding } from "./phase1/types"
import type { PortfolioTransaction } from "./transactions/types"
import type { AvailableAsset } from "./phase3/types"
import { useMyPortfolio } from "./use-my-portfolio"
import {
  allocationSlices,
  computeTotals,
  holdingsStatus,
  slicesFromShares,
  statusWithCounts,
  topMovers,
  valueSeriesFromTwr,
} from "./view-model"

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-muted ${className}`} />
}

/** Shown in place of a card when the live (phase 1) request failed. */
function UnavailableCard({ title }: { title: string }) {
  return (
    <Card className="flex h-full min-h-32 items-center justify-center p-4 ring-inset">
      <p className="text-xs text-muted-foreground">{title} در دسترس نیست</p>
    </Card>
  )
}

function MyPortfolioGridInner() {
  const {
    url,
    patchUrl,
    phase2Params,
    phase3Params,
    live,
    history,
    analysis,
    daily,
    liveQuery,
    historyQuery,
    analysisQuery,
    dailyQuery,
    refreshPhase1,
  } = useMyPortfolio()
  const queryClient = useQueryClient()

  const [addOpen, setAddOpen] = useState(false)
  const [addAsset, setAddAsset] = useState<string | undefined>()
  const [sellAsset, setSellAsset] = useState<string | null>(null)
  const [manageAsset, setManageAsset] = useState<string | null>(null)
  const [editTx, setEditTx] = useState<PortfolioTransaction | null>(null)
  const [impactId, setImpactId] = useState<string | number | null>(
    url.transactionId ?? null
  )
  const [refreshing, setRefreshing] = useState(false)

  const holdings = useMemo(
    () => (live.data.holdings ?? []) as Phase1Holding[],
    [live.data.holdings]
  )

  const totals = useMemo(
    () => computeTotals(live.data, holdings),
    [live.data, holdings]
  )
  const slices = useMemo(() => {
    const fromApi = slicesFromShares(live.data.asset_shares)
    if (fromApi.length > 0) return fromApi
    return allocationSlices(
      holdings,
      typeof live.data.cash_irr === "number" ? live.data.cash_irr : undefined
    )
  }, [holdings, live.data.asset_shares, live.data.cash_irr])
  const status = useMemo(
    () => statusWithCounts(holdingsStatus(holdings), live.data.asset_counts),
    [holdings, live.data.asset_counts]
  )
  const movers = useMemo(() => topMovers(holdings), [holdings])

  const dailyChange = resolveDailyChange({
    current: daily.data?.portfolio?.current_value_usd,
    yesterday: daily.data?.portfolio?.yesterday_value_usd,
    changePercent: daily.data?.portfolio?.change_percent,
  })

  // Real daily series from the live endpoint's `twr.twr_series`.
  const valueSeries = useMemo(
    () => ({
      usd: valueSeriesFromTwr(live.data.twr?.twr_series, "value_usd"),
      irr: valueSeriesFromTwr(live.data.twr?.twr_series, "value_irr"),
    }),
    [live.data.twr?.twr_series]
  )

  const availableAssets = useMemo(() => {
    const raw = analysis.data.available_assets
    return Array.isArray(raw) ? (raw as AvailableAsset[]) : []
  }, [analysis.data.available_assets])

  const overlays = useMemo(
    () => normalizeTwrOverlays(analysis.data.twr_analysis),
    [analysis.data.twr_analysis]
  )

  const lastSyncedAt =
    analysis.lastSyncedAt ?? history.lastSyncedAt ?? live.lastSyncedAt
  const asOf = history.data.metadata?.as_of_date
  const comparisonDisabled = url.comparisonAsset === "none"

  useEffect(() => {
    if (!analysisQuery.isError) return
    const apiStatus = toApiError(analysisQuery.error).status
    if (apiStatus === 400 && url.comparisonAsset !== "USDT") {
      toast.error("دارایی مقایسه نامعتبر است؛ بازگشت به تتر.")
      patchUrl({ comparisonAsset: "USDT" })
    }
  }, [analysisQuery.isError, analysisQuery.error, url.comparisonAsset, patchUrl])

  async function handleRefresh() {
    setRefreshing(true)
    try {
      await refreshPhase1()
      await Promise.all([
        queryClient.fetchQuery({
          queryKey: queryKeys.portfolio.phase2({
            ...phase2Params,
            refresh: true,
          }),
          queryFn: () => getPortfolioPhase2({ ...phase2Params, refresh: true }),
        }),
        queryClient.fetchQuery({
          queryKey: queryKeys.portfolio.phase3(phase3Params as Record<string, unknown>),
          queryFn: () => getPortfolioPhase3(phase3Params),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.portfolio.phase4() }),
      ])
      await Promise.all([
        historyQuery.refetch(),
        analysisQuery.refetch(),
        dailyQuery.refetch(),
      ])
    } catch (error) {
      // The API client rejects with a plain object, which Next's overlay
      // renders as "[object Object]" when left unhandled.
      toast.error(toApiError(error).message)
    } finally {
      setRefreshing(false)
    }
  }

  function openAdd(asset?: string) {
    setAddAsset(asset)
    setAddOpen(true)
  }

  function openImpact(id: string | number) {
    setImpactId(id)
    patchUrl({ transactionId: String(id) })
  }

  function closeImpact() {
    setImpactId(null)
    patchUrl({ transactionId: undefined })
  }

  const liveLoading = liveQuery.isLoading
  const liveFailed = liveQuery.isError

  return (
    <div className="space-y-6">
      <PortfolioHeader
        lastSyncedAt={lastSyncedAt}
        usdIrrRateUsed={
          typeof live.data.usd_irr_rate_used === "number"
            ? live.data.usd_irr_rate_used
            : undefined
        }
        usdtAsOfDate={
          typeof live.data.usdt_as_of_date === "string"
            ? live.data.usdt_as_of_date
            : typeof history.data.metadata?.usdt_as_of_date === "string"
              ? history.data.metadata.usdt_as_of_date
              : undefined
        }
        onRefresh={handleRefresh}
        refreshing={refreshing}
        aboveTicker={
          <TransactionsListSection
            onRowClick={(id) => openImpact(id)}
            onEdit={(tx) => setEditTx(tx)}
          />
        }
      />

      {/* ── ردیف ۱: کارت‌های KPI ─────────────────────────────── */}
      {liveLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : liveFailed ? (
        <QueryErrorState
          error={liveQuery.error}
          titleOverride="نتوانستیم وضعیت زنده سبد را بارگذاری کنیم"
          isRetrying={liveQuery.isFetching}
          onRetry={() => void liveQuery.refetch()}
        />
      ) : (
        <PortfolioKpiCards
          totals={totals}
          totalValueUsd={
            typeof live.data.total_value_usd === "number"
              ? live.data.total_value_usd
              : null
          }
          dailyChangePercent={dailyChange.changePercent}
          valueSeries={valueSeries}
        />
      )}

      {/* ── ردیف ۲: دارایی‌ها + تخصیص/خلاصه ─────────────────── */}
      <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <HoldingsCard
          holdings={holdings}
          query={{
            isLoading: liveLoading,
            isError: liveFailed,
            error: liveQuery.error,
            isFetching: liveQuery.isFetching,
            onRetry: () => void liveQuery.refetch(),
          }}
          onAdd={openAdd}
          onSell={setSellAsset}
          onEdit={setManageAsset}
        />
        <div className="flex min-h-0 flex-col gap-4">
          {liveLoading ? (
            <>
              <Skeleton className="h-56" />
              <Skeleton className="h-44" />
            </>
          ) : liveFailed ? (
            <>
              <UnavailableCard title="تخصیص دارایی" />
              <UnavailableCard title="خلاصه وضعیت" />
            </>
          ) : (
            <>
              <div className="shrink-0">
                <AssetAllocationCard slices={slices} />
              </div>
              <div className="min-h-0 flex-1">
                <PortfolioStatusCard status={status} />
              </div>
            </>
          )}
        </div>
      </div>

      <PortfolioComparisonSection />

      {/* ── ردیف ۳: عملکرد + تحلیل + بیشترین تغییرات ──────────── */}
      <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,5fr)_minmax(0,5fr)_minmax(0,3fr)]">
        <PerformanceChart
          chart={history.data.value_chart}
          period={url.period}
          currency={url.currency}
          onPeriodChange={(period) => patchUrl({ period })}
          onCurrencyChange={(currency) => patchUrl({ currency })}
          isLoading={historyQuery.isLoading}
          isFetching={historyQuery.isFetching}
          error={historyQuery.isError ? historyQuery.error : null}
          onRetry={() => void historyQuery.refetch()}
        />
        <PerformanceAnalysis
          data={analysis.data}
          isLoading={analysisQuery.isLoading}
          isFetching={analysisQuery.isFetching}
          error={analysisQuery.isError ? analysisQuery.error : null}
          onRetry={() => void analysisQuery.refetch()}
        />
        {liveLoading ? (
          <Skeleton className="h-64" />
        ) : liveFailed ? (
          <UnavailableCard title="بیشترین تغییرات" />
        ) : (
          <MoversPanel losers={movers.losers} gainers={movers.gainers} />
        )}
      </div>

      {/* ── جزئیات بیشتر از API (بدون تغییر نسبت به قبل) ──────── */}
      <section className="space-y-4" aria-label="جزئیات تکمیلی">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-base font-semibold">جزئیات تکمیلی</h2>
            {asOf ? (
              <p className="text-xs text-muted-foreground">
                تاریخ داده: {formatJalaliDate(asOf)}
              </p>
            ) : null}
          </div>
          {typeof live.data.cash_irr === "number" ? (
            <p className="text-xs text-muted-foreground">
              نقدینگی:{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {formatToman(live.data.cash_irr)} تومان
              </span>
            </p>
          ) : null}
        </div>

        <PeriodCurrencyControls
          period={url.period}
          currency={url.currency}
          startDate={url.startDate}
          endDate={url.endDate}
          onPeriodChange={(period) => patchUrl({ period })}
          onCurrencyChange={(currency) => patchUrl({ currency })}
          onCustomDatesChange={(startDate, endDate) =>
            patchUrl({ startDate, endDate, period: "CUSTOM" })
          }
        />

        {dailyQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : dailyQuery.isError ? (
          <QueryErrorState
            error={dailyQuery.error}
            titleOverride="تغییرات روزانه در دسترس نیست"
            isRetrying={dailyQuery.isFetching}
            onRetry={() => void dailyQuery.refetch()}
          />
        ) : (
          <DailyChangeCards data={daily.data} />
        )}

        {!historyQuery.isError ? (
          <>
            <AlertsBox alerts={history.data.alerts} />

            {historyQuery.isLoading ? (
              <Skeleton className="h-80" />
            ) : (
              <LazyTwrChart
                chart={history.data.twr_chart}
                daysCount={history.data.history?.days_count}
                overlays={overlays}
                onMarkerClick={(id, marker: TwrMarker) => {
                  if (id != null) openImpact(id)
                  else if (marker.transaction_id != null)
                    openImpact(marker.transaction_id)
                }}
              />
            )}

            <ComparisonPanel
              comparison={
                analysisQuery.isError ? undefined : analysis.data.comparison
              }
              availableAssets={availableAssets}
              comparisonAsset={url.comparisonAsset}
              onComparisonAssetChange={(symbol) =>
                patchUrl({ comparisonAsset: symbol })
              }
              isError={
                analysisQuery.isError &&
                toApiError(analysisQuery.error).status !== 400
              }
              error={analysisQuery.error}
              isFetching={analysisQuery.isFetching}
              onRetry={() => void analysisQuery.refetch()}
              disabled={comparisonDisabled}
            />

            <LazyAllocationAreaChart
              evolutionByDate={
                history.data.holdings_evolution?.evolution_by_date
              }
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <StatisticsCards statistics={history.data.statistics} />
              <MonthlyComparisonCard data={history.data.monthly_comparison} />
            </div>
          </>
        ) : null}

        {!analysisQuery.isError ? (
          <RealUsdReturnsTable data={analysis.data.real_usd_returns} />
        ) : null}
      </section>

      <AdminDebugPanel
        data={{
          ...live.data,
          backfilled_days: history.data.metadata?.backfilled_days,
          usdt_source:
            live.data.usdt_source ?? history.data.metadata?.usdt_source,
          usdt_as_of_date:
            live.data.usdt_as_of_date ??
            history.data.metadata?.usdt_as_of_date,
        }}
      />

      <AddTransactionModal
        open={addOpen}
        onOpenChange={setAddOpen}
        initialAsset={addAsset}
      />
      <SellTransactionModal
        open={sellAsset != null}
        onOpenChange={(o) => {
          if (!o) setSellAsset(null)
        }}
        initialAsset={sellAsset ?? undefined}
      />
      <AssetTradesDialog
        asset={manageAsset}
        onOpenChange={(o) => {
          if (!o) setManageAsset(null)
        }}
        onEdit={setEditTx}
      />
      <EditTransactionModal
        open={editTx != null}
        onOpenChange={(o) => {
          if (!o) setEditTx(null)
        }}
        initialTransaction={editTx}
      />
      <TradeImpactModal
        open={impactId != null}
        transactionId={impactId}
        onOpenChange={(o) => {
          if (!o) closeImpact()
        }}
      />
    </div>
  )
}

export function MyPortfolioGrid() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-20" />
          <Skeleton className="h-40" />
        </div>
      }
    >
      <MyPortfolioGridInner />
    </Suspense>
  )
}
