"use client"

import { useState } from "react"
import { CrisisPanel } from "./components/crisis-panel"
import { DollarPerformanceChart } from "./components/dollar-performance-chart"
import { KeyLevelsPanel } from "./components/key-levels-panel"
import { PerformanceHeader } from "./components/performance-header"
import { PerformanceSummary } from "./components/performance-summary"
import { PortfolioStatusPanel } from "./components/portfolio-status-panel"
import { RiskComparePanel } from "./components/risk-compare-panel"
import type { PerformanceRange } from "./types"

// * Dollar performance page — mock analytics until portfolio performance API
export function DollarPerformanceGrid() {
  const [range, setRange] = useState<PerformanceRange>("3M")

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 md:gap-3.5">
      <PerformanceHeader />

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <div className="flex min-w-0 flex-col gap-2.5">
          <DollarPerformanceChart range={range} onRangeChange={setRange} />
          <CrisisPanel />
          <PerformanceSummary />
        </div>

        <div className="flex min-w-0 flex-col gap-2.5">
          <PortfolioStatusPanel />
          <KeyLevelsPanel />
          <RiskComparePanel range={range} />
        </div>
      </div>
    </div>
  )
}
