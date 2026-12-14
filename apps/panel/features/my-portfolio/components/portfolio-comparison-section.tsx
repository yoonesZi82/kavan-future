"use client"

import { DailyChangesTable } from "@/features/my-portfolio/phase4/components/daily-changes-table"
import { usePortfolioPhase4 } from "@/features/my-portfolio/phase4/hooks"
import { unwrapPhase4 } from "@/features/my-portfolio/phase4/unwrap"
import { GoldComparisonTable } from "@/features/my-portfolio/phase3/components/gold-comparison-table"
import { CollapsibleSection } from "./collapsible-section"

/** «مقایسه» on سبد من — daily (phase4) + portfolio vs gold (phase3). Trade CRUD untouched. */
export function PortfolioComparisonSection() {
  return (
    <CollapsibleSection title="مقایسه">
      <ComparisonContent />
    </CollapsibleSection>
  )
}

/** Mounted only after the button is clicked, so the phase4 query starts lazily. */
function ComparisonContent() {
  const dailyQuery = usePortfolioPhase4()
  const { data } = unwrapPhase4(dailyQuery.data)

  return (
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
  )
}
