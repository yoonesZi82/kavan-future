"use client"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { deltaArrow, deltaTextClass } from "@/lib/delta"
import { formatJalaliDate, formatPercent, formatToman, formatUsd } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"
import { resolveDailyChange } from "../resolve-daily-change"
import type { Phase4Data } from "../types"

function ChangeLine({
  changePercent,
  missingYesterday,
}: {
  changePercent: number | null
  missingYesterday: boolean
}) {
  if (missingYesterday) {
    return (
      <Tooltip>
        <TooltipTrigger
          type="button"
          className="text-sm text-muted-foreground"
        >
          —
        </TooltipTrigger>
        <TooltipContent className="text-xs">
          داده دیروز موجود نیست
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <p
      className={cn(
        "text-sm font-semibold tabular-nums",
        deltaTextClass(changePercent)
      )}
    >
      {deltaArrow(changePercent)} {formatPercent(changePercent)}
    </p>
  )
}

export function DailyChangeCards({ data }: { data: Phase4Data | undefined }) {
  if (!data) return null

  const portfolio = resolveDailyChange({
    current: data.portfolio?.current_value_usd,
    yesterday: data.portfolio?.yesterday_value_usd,
    changePercent: data.portfolio?.change_percent,
  })
  const rate = resolveDailyChange({
    current: data.usd_rate?.current_rate,
    yesterday: data.usd_rate?.yesterday_rate,
    changePercent: data.usd_rate?.change_percent,
  })

  return (
    <section
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      aria-label="تغییرات روزانه"
    >
      <div className="rounded-xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">ارزش سبد (دلار)</p>
        <p className="mt-1 text-xl font-bold tabular-nums">
          {formatUsd(portfolio.current)}
        </p>
        <ChangeLine
          changePercent={portfolio.changePercent}
          missingYesterday={portfolio.missingYesterday}
        />
        <p className="mt-1 text-[11px] text-muted-foreground">
          دیروز:{" "}
          {portfolio.missingYesterday
            ? "—"
            : formatUsd(portfolio.yesterday)}
        </p>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs text-muted-foreground">نرخ دلار</p>
          {(data.usdt_source || data.usdt_as_of_date) && (
            <Tooltip>
              <TooltipTrigger
                type="button"
                className="text-[10px] text-muted-foreground underline-offset-2 hover:underline"
              >
                منبع
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs">
                <p>{data.usdt_source ?? "—"}</p>
                <p>
                  {data.usdt_as_of_date
                    ? formatJalaliDate(data.usdt_as_of_date)
                    : "—"}
                </p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        <p className="mt-1 text-xl font-bold tabular-nums">
          {rate.current != null ? formatToman(rate.current) : "—"}
        </p>
        <ChangeLine
          changePercent={rate.changePercent}
          missingYesterday={rate.missingYesterday}
        />
        <p className="mt-1 text-[11px] text-muted-foreground">
          دیروز:{" "}
          {rate.missingYesterday
            ? "—"
            : rate.yesterday != null
              ? formatToman(rate.yesterday)
              : "—"}
        </p>
      </div>
    </section>
  )
}
