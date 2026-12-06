"use client"

import { pnlColor } from "@/lib/colors"
import { formatPercent, safeText } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"
import { betterEmoji, resolveBetter } from "../better-winner"
import type { ComparisonSummary as Summary } from "../types"

export function ComparisonSummaryCard({
  summary,
  assetName,
}: {
  summary: Summary | undefined
  assetName?: string
}) {
  if (!summary) return null

  const winner = resolveBetter(summary.better)
  const emoji = betterEmoji(winner)
  const marketLabel = assetName || "بازار"

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted-foreground">
            بازدهی سبد {winner === "portfolio" ? emoji : ""}
          </p>
          <p
            className={cn(
              "mt-1 text-lg font-bold tabular-nums",
              pnlColor(summary.portfolio_final_return_percent)
            )}
          >
            {formatPercent(summary.portfolio_final_return_percent)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">تفاوت</p>
          <p
            className={cn(
              "mt-1 text-xl font-bold tabular-nums",
              pnlColor(summary.difference_percent)
            )}
          >
            {formatPercent(summary.difference_percent)}
          </p>
        </div>
        <div className="sm:text-left">
          <p className="text-xs text-muted-foreground">
            بازدهی {marketLabel} {winner === "asset" ? emoji : ""}
          </p>
          <p className="mt-1 text-lg font-semibold tabular-nums">
            {formatPercent(summary.asset_final_return_percent)}
          </p>
        </div>
      </div>
      {summary.message ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {safeText(summary.message)}
        </p>
      ) : null}
    </div>
  )
}
