"use client"

import { deltaTextClass, formatDeltaPercent, formatDeltaUsd } from "@/lib/delta"
import type { MonthlyComparison } from "../types"

export function MonthlyComparisonCard({
  data,
}: {
  data: MonthlyComparison | undefined
}) {
  if (!data) return null
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">مقایسه ماهانه</p>
      <p
        className={`mt-2 text-xl font-bold tabular-nums ${deltaTextClass(data.change_usd)}`}
      >
        {formatDeltaUsd(data.change_usd)}
      </p>
      <p
        className={`text-sm tabular-nums ${deltaTextClass(data.change_percent)}`}
      >
        {formatDeltaPercent(data.change_percent)}
      </p>
      {data.message ? (
        <p className="mt-2 text-xs text-muted-foreground">{data.message}</p>
      ) : null}
    </div>
  )
}
