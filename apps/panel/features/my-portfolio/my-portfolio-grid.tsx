"use client"

import { useState } from "react"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { PortfolioHeader } from "@/features/my-portfolio/phase1/components/portfolio-header"
import { KpiCards } from "@/features/my-portfolio/phase1/components/kpi-cards"
import { HoldingsTable } from "@/features/my-portfolio/phase1/components/holdings-table"
import { AdminDebugPanel } from "@/features/my-portfolio/phase1/components/admin-debug-panel"
import {
  unwrapPhase1,
  usePortfolioPhase1,
  useRefreshPhase1,
} from "@/features/my-portfolio/phase1/hooks"
import { CreateTransactionForm } from "@/features/my-portfolio/transactions/components/create-transaction-form"
import type { Phase1Holding } from "@/features/my-portfolio/phase1/types"

export function MyPortfolioGrid() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    usePortfolioPhase1()
  const refreshPhase1 = useRefreshPhase1()
  const [refreshing, setRefreshing] = useState(false)

  const { lastSyncedAt, data: phase1 } = unwrapPhase1(data)
  const holdings = (phase1.holdings ?? []) as Phase1Holding[]

  async function handleRefresh() {
    setRefreshing(true)
    try {
      await refreshPhase1()
    } finally {
      setRefreshing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <QueryErrorState
        error={error}
        titleOverride="نتوانستیم سبد شما را بارگذاری کنیم"
        isRetrying={isFetching}
        onRetry={() => void refetch()}
      />
    )
  }

  return (
    <div className="space-y-6">
      <PortfolioHeader
        lastSyncedAt={lastSyncedAt}
        usdIrrRateUsed={
          typeof phase1.usd_irr_rate_used === "number"
            ? phase1.usd_irr_rate_used
            : undefined
        }
        usdtAsOfDate={
          typeof phase1.usdt_as_of_date === "string"
            ? phase1.usdt_as_of_date
            : undefined
        }
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      <KpiCards
        totalValueIrr={
          typeof phase1.total_value_irr === "number"
            ? phase1.total_value_irr
            : undefined
        }
        totalValueUsd={
          typeof phase1.total_value_usd === "number"
            ? phase1.total_value_usd
            : undefined
        }
        cashIrr={
          typeof phase1.cash_irr === "number" ? phase1.cash_irr : undefined
        }
        realizedPnl={
          typeof phase1.total_realized_pnl_irr === "number"
            ? phase1.total_realized_pnl_irr
            : undefined
        }
        unrealizedPnl={
          typeof phase1.total_unrealized_pnl_irr === "number"
            ? phase1.total_unrealized_pnl_irr
            : undefined
        }
      />

      <section className="space-y-3">
        <h2 className="text-base font-semibold">دارایی‌ها</h2>
        <HoldingsTable holdings={holdings} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">ثبت تراکنش</h2>
        <CreateTransactionForm />
      </section>

      <AdminDebugPanel data={phase1} />
    </div>
  )
}
