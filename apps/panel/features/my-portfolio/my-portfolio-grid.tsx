"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Button } from "@workspace/ui/components/button"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { toApiError } from "@/lib/api/errors"
import { queryKeys } from "@/lib/api/query-keys"
import { formatJalaliDate } from "@/lib/format"
import { PortfolioHeader } from "@/features/my-portfolio/phase1/components/portfolio-header"
import { KpiCards } from "@/features/my-portfolio/phase1/components/kpi-cards"
import { HoldingsTable } from "@/features/my-portfolio/phase1/components/holdings-table"
import { AdminDebugPanel } from "@/features/my-portfolio/phase1/components/admin-debug-panel"
import { AlertsBox } from "@/features/my-portfolio/phase2/components/alerts-box"
import { PeriodCurrencyControls } from "@/features/my-portfolio/phase2/components/period-currency-controls"
import { MonthlyComparisonCard } from "@/features/my-portfolio/phase2/components/monthly-comparison-card"
import { StatisticsCards } from "@/features/my-portfolio/phase2/components/statistics-cards"
import {
  LazyAllocationAreaChart,
  LazyAllocationDonut,
  LazyTwrChart,
  LazyValueChart,
} from "@/features/my-portfolio/phase2/components/lazy-charts"
import { getPortfolioPhase2 } from "@/features/my-portfolio/phase2/api"
import type { TwrMarker } from "@/features/my-portfolio/phase2/types"
import { TwrAnalysisCard } from "@/features/my-portfolio/phase3/components/twr-analysis-card"
import { SignalsPanel } from "@/features/my-portfolio/phase3/components/signals-panel"
import { ComparisonPanel } from "@/features/my-portfolio/phase3/components/comparison-panel"
import { RealUsdReturnsTable } from "@/features/my-portfolio/phase3/components/real-usd-returns-table"
import { normalizeTwrOverlays } from "@/features/my-portfolio/phase3/overlays"
import { getPortfolioPhase3 } from "@/features/my-portfolio/phase3/api"
import { DailyChangeCards } from "@/features/my-portfolio/phase4/components/daily-change-cards"
import { TransactionsTable } from "@/features/my-portfolio/transactions/components/transactions-table"
import {
  AddTransactionModal,
  EditTransactionModal,
  SellTransactionModal,
} from "@/features/my-portfolio/transactions/components/transaction-modal"
import { TradeImpactModal } from "@/features/my-portfolio/trade-impact/components/trade-impact-modal"
import type { Phase1Holding } from "./phase1/types"
import type { PortfolioTransaction } from "./transactions/types"
import type { AvailableAsset } from "./phase3/types"
import { useMyPortfolio } from "./use-my-portfolio"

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
  const [sellAsset, setSellAsset] = useState<string | null>(null)
  const [editTx, setEditTx] = useState<PortfolioTransaction | null>(null)
  const [impactId, setImpactId] = useState<string | number | null>(
    url.transactionId ?? null
  )
  const [refreshing, setRefreshing] = useState(false)

  const holdings = (live.data.holdings ?? []) as Phase1Holding[]
  const phase2Tx = useMemo(() => {
    const raw = history.data.transactions
    return Array.isArray(raw) ? (raw as PortfolioTransaction[]) : []
  }, [history.data.transactions])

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
    const status = toApiError(analysisQuery.error).status
    if (status === 400 && url.comparisonAsset !== "USDT") {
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
    } finally {
      setRefreshing(false)
    }
  }

  function openImpact(id: string | number) {
    setImpactId(id)
    patchUrl({ transactionId: String(id) })
  }

  function closeImpact() {
    setImpactId(null)
    patchUrl({ transactionId: undefined })
  }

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
      />

      {asOf ? (
        <p className="text-xs text-muted-foreground">
          تاریخ داده: {formatJalaliDate(asOf)}
        </p>
      ) : null}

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

      <div className="flex justify-end">
        <Button type="button" onClick={() => setAddOpen(true)}>
          ثبت معامله
        </Button>
      </div>

      {dailyQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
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

      {historyQuery.isError ? (
        <QueryErrorState
          error={historyQuery.error}
          titleOverride="تحلیل تاریخی در دسترس نیست"
          isRetrying={historyQuery.isFetching}
          onRetry={() => void historyQuery.refetch()}
        />
      ) : (
        <AlertsBox alerts={history.data.alerts} />
      )}

      {analysisQuery.isLoading ? (
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
      ) : analysisQuery.isError ? (
        <QueryErrorState
          error={analysisQuery.error}
          titleOverride="تحلیل پیشرفته در دسترس نیست"
          isRetrying={analysisQuery.isFetching}
          onRetry={() => void analysisQuery.refetch()}
        />
      ) : (
        <SignalsPanel signals={analysis.data.signals} />
      )}

      {liveQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : liveQuery.isError ? (
        <QueryErrorState
          error={liveQuery.error}
          titleOverride="نتوانستیم وضعیت زنده سبد را بارگذاری کنیم"
          isRetrying={liveQuery.isFetching}
          onRetry={() => void liveQuery.refetch()}
        />
      ) : (
        <KpiCards
          totalValueIrr={
            typeof live.data.total_value_irr === "number"
              ? live.data.total_value_irr
              : undefined
          }
          totalValueUsd={
            typeof live.data.total_value_usd === "number"
              ? live.data.total_value_usd
              : undefined
          }
          cashIrr={
            typeof live.data.cash_irr === "number"
              ? live.data.cash_irr
              : undefined
          }
          cashUsd={
            typeof live.data.cash_usd === "number" ? live.data.cash_usd : null
          }
          realizedPnl={
            typeof live.data.total_realized_pnl_irr === "number"
              ? live.data.total_realized_pnl_irr
              : undefined
          }
          unrealizedPnl={
            typeof live.data.total_unrealized_pnl_irr === "number"
              ? live.data.total_unrealized_pnl_irr
              : undefined
          }
          usdIrrRateUsed={
            typeof live.data.usd_irr_rate_used === "number"
              ? live.data.usd_irr_rate_used
              : undefined
          }
          currency={url.currency}
          onCurrencyChange={(currency) => patchUrl({ currency })}
          snapshotDateLabel={
            history.data.latest_snapshot?.date
              ? `اسنپ‌شات: ${formatJalaliDate(history.data.latest_snapshot.date)}`
              : undefined
          }
        />
      )}

      {!analysisQuery.isError && !analysisQuery.isLoading ? (
        <TwrAnalysisCard analysis={analysis.data.twr_analysis} />
      ) : null}

      {!historyQuery.isError ? (
        <>
          {historyQuery.isLoading ? (
            <div className="h-80 animate-pulse rounded-xl bg-muted" />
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

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <LazyValueChart chart={history.data.value_chart} />
              <LazyAllocationAreaChart
                evolutionByDate={
                  history.data.holdings_evolution?.evolution_by_date
                }
              />
            </div>
            <LazyAllocationDonut
              breakdown={history.data.latest_snapshot?.holdings_breakdown}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <StatisticsCards statistics={history.data.statistics} />
            <MonthlyComparisonCard data={history.data.monthly_comparison} />
          </div>
        </>
      ) : null}

      {!analysisQuery.isError ? (
        <RealUsdReturnsTable data={analysis.data.real_usd_returns} />
      ) : null}

      <section className="space-y-3">
        <h2 className="text-base font-semibold">دارایی‌ها</h2>
        {!liveQuery.isError ? (
          <HoldingsTable
            holdings={holdings}
            onSell={(h) => setSellAsset(h.asset)}
          />
        ) : null}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">تاریخچه معاملات</h2>
        {!historyQuery.isError ? (
          <TransactionsTable
            rows={phase2Tx}
            onRowClick={(id) => openImpact(id)}
            onEdit={(tx) => setEditTx(tx)}
          />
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

      <AddTransactionModal open={addOpen} onOpenChange={setAddOpen} />
      <SellTransactionModal
        open={sellAsset != null}
        onOpenChange={(o) => {
          if (!o) setSellAsset(null)
        }}
        initialAsset={sellAsset ?? undefined}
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
          <div className="h-20 animate-pulse rounded-xl bg-muted" />
          <div className="h-40 animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <MyPortfolioGridInner />
    </Suspense>
  )
}
