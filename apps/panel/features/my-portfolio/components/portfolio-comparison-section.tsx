"use client"

import { DailyChangesTable } from "@/features/my-portfolio/phase4/components/daily-changes-table"
import { usePortfolioPhase4 } from "@/features/my-portfolio/phase4/hooks"
import { unwrapPhase4 } from "@/features/my-portfolio/phase4/unwrap"
import { GoldComparisonTable } from "@/features/my-portfolio/phase3/components/gold-comparison-table"

/** «مقایسه» on سبد من — daily (phase4) + portfolio vs gold (phase3). Trade CRUD untouched. */
export function PortfolioComparisonSection() {
  const dailyQuery = usePortfolioPhase4()
  const { data } = unwrapPhase4(dailyQuery.data)

  return (
    <section className="space-y-4" aria-label="مقایسه">
      <h2 className="text-base font-semibold">مقایسه</h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <DailyChangesTable
          data={data}
          isLoading={dailyQuery.isLoading}
          isFetching={dailyQuery.isFetching}
          error={dailyQuery.isError ? dailyQuery.error : null}
          onRetry={() => void dailyQuery.refetch()}
        />
        <GoldComparisonTable />
      </div>
    </section>
  )
}
