"use client"

import { pnlColor } from "@/lib/colors"
import { formatPercent } from "@/lib/format"
import type { Phase2Statistics } from "../types"

export function StatisticsCards({
  statistics,
}: {
  statistics: Phase2Statistics | undefined
}) {
  if (!statistics) return null
  const drawdown =
    statistics.max_drawdown_percent != null
      ? -Math.abs(statistics.max_drawdown_percent)
      : null

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">روزهای سود/زیان</p>
        <p className="mt-2 text-sm font-semibold">
          <span className="text-gain">{statistics.win_days ?? "—"} روز سودده</span>
          {" / "}
          <span className="text-loss">
            {statistics.lose_days ?? "—"} روز زیان‌ده
          </span>
        </p>
      </div>
      <div className="rounded-xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">حداکثر افت</p>
        <p className={`mt-2 text-xl font-bold tabular-nums ${pnlColor(drawdown)}`}>
          {formatPercent(drawdown)}
        </p>
      </div>
    </div>
  )
}
