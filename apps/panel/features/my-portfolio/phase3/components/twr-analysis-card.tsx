"use client"

import { Info } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { pnlColor } from "@/lib/colors"
import { formatJalaliDate, formatPercent, safeText } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"
import { directionLabel, powerLabel, structureLabel } from "../labels"
import type { TwrAnalysis } from "../types"

function formatOneDecimal(n: number | undefined | null): string {
  if (n == null || Number.isNaN(n)) return "—"
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(n)
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex rounded-md border bg-muted/40 px-2 py-0.5 text-xs font-medium">
      {children}
    </span>
  )
}

export function TwrAnalysisCard({
  analysis,
}: {
  analysis: TwrAnalysis | undefined
}) {
  if (!analysis) return null

  if (analysis.insufficient_data) {
    return (
      <div
        className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground"
        role="status"
      >
        داده کافی برای تحلیل نیست
      </div>
    )
  }

  const dates = analysis.reference_dates

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold">تحلیل TWR (۳ روز اخیر)</h3>
        {dates ? (
          <Tooltip>
            <TooltipTrigger
              type="button"
              className="text-muted-foreground"
              aria-label="تاریخ‌های مرجع"
            >
              <Info className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent className="text-xs" side="bottom">
              <p>P1: {formatJalaliDate(String(dates.P1 ?? ""))}</p>
              <p>P2: {formatJalaliDate(String(dates.P2 ?? ""))}</p>
              <p>P3: {formatJalaliDate(String(dates.P3 ?? ""))}</p>
            </TooltipContent>
          </Tooltip>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Badge>جهت: {directionLabel(analysis.direction_3)}</Badge>
        <Badge>شدت: {powerLabel(analysis.power_3)}</Badge>
        <Badge>ساختار: {structureLabel(analysis.structure_3)}</Badge>
      </div>

      {analysis.structure_message ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {safeText(analysis.structure_message)}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">بازدهی ۳ روزه</p>
          <p
            className={cn(
              "font-bold tabular-nums",
              pnlColor(analysis.return_3_percent)
            )}
          >
            {formatPercent(analysis.return_3_percent)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">مقدار قدرت</p>
          <p className="font-semibold tabular-nums">
            {formatOneDecimal(analysis.power_value_percent)}%
          </p>
        </div>
      </div>
    </div>
  )
}
