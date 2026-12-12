"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Info, RefreshCw } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { formatJalaliDate, formatRelativeTime, formatToman } from "@/lib/format"
import { MarketTicker } from "@/features/my-portfolio/market-inputs/components/market-ticker"
import { UsdIrrBadge } from "@/features/my-portfolio/market-inputs/components/usd-irr-badge"

type PortfolioHeaderProps = {
  lastSyncedAt?: string
  usdIrrRateUsed?: number
  usdtAsOfDate?: string
  onRefresh: () => Promise<unknown>
  refreshing?: boolean
  /** Rendered between the title row and the live-price ticker. */
  aboveTicker?: ReactNode
}

export function PortfolioHeader({
  lastSyncedAt,
  usdIrrRateUsed,
  usdtAsOfDate,
  onRefresh,
  refreshing,
  aboveTicker,
}: PortfolioHeaderProps) {
  const [, setTick] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold">سبد من</h1>
          <p className="text-xs text-muted-foreground">
            آخرین به‌روزرسانی:{" "}
            {lastSyncedAt ? formatRelativeTime(lastSyncedAt) : "—"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <UsdIrrBadge />
          <Tooltip>
            <TooltipTrigger
              type="button"
              className="inline-flex size-8 items-center justify-center rounded-md border text-muted-foreground"
              aria-label="اطلاعات نرخ دلار"
            >
              <Info className="size-4" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs" side="bottom">
              <p>
                نرخ محاسبات:{" "}
                {usdIrrRateUsed != null
                  ? `${formatToman(usdIrrRateUsed)} تومان`
                  : "—"}
              </p>
              <p className="mt-1">
                {usdtAsOfDate
                  ? `نرخ دلار مربوط به ${formatJalaliDate(usdtAsOfDate)} است`
                  : "تاریخ نرخ دلار مشخص نیست"}
              </p>
            </TooltipContent>
          </Tooltip>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={refreshing}
            onClick={() => void onRefresh()}
          >
            <RefreshCw
              className={`size-4 ${refreshing ? "animate-spin" : ""}`}
            />
            به‌روزرسانی
          </Button>
        </div>
      </div>
      {aboveTicker}
      <MarketTicker />
    </div>
  )
}
