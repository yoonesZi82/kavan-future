"use client"

import { Info } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { cashColor, pnlColor } from "@/lib/colors"
import { formatToman, formatUsd } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"

type DisplayCurrency = "IRR" | "USD"

type KpiCardsProps = {
  totalValueIrr?: number
  totalValueUsd?: number
  cashIrr?: number
  cashUsd?: number | null
  realizedPnl?: number
  unrealizedPnl?: number
  usdIrrRateUsed?: number
  currency: DisplayCurrency
  onCurrencyChange: (currency: DisplayCurrency) => void
  snapshotDateLabel?: string
}

function Card({
  title,
  value,
  className,
  action,
}: {
  title: string
  value: string
  className?: string
  action?: React.ReactNode
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs text-muted-foreground">{title}</p>
        {action}
      </div>
      <p className={cn("mt-2 text-xl font-bold tabular-nums", className)}>
        {value}
      </p>
    </div>
  )
}

export function KpiCards({
  totalValueIrr,
  totalValueUsd,
  cashIrr,
  cashUsd,
  realizedPnl,
  unrealizedPnl,
  usdIrrRateUsed,
  currency,
  onCurrencyChange,
  snapshotDateLabel,
}: KpiCardsProps) {
  // Never convert cash on the client — USD display only if API provides it.
  const cashDisplay =
    currency === "USD" ? formatUsd(cashUsd ?? null) : formatToman(cashIrr)

  const rateTooltip = (
    <Tooltip>
      <TooltipTrigger
        type="button"
        className="inline-flex text-muted-foreground"
        aria-label="نرخ دلار محاسبات"
      >
        <Info className="size-3.5" />
      </TooltipTrigger>
      <TooltipContent className="text-xs">
        نرخ:{" "}
        {usdIrrRateUsed != null ? `${formatToman(usdIrrRateUsed)} تومان` : "—"}
      </TooltipContent>
    </Tooltip>
  )

  return (
    <div className="space-y-2">
      {snapshotDateLabel ? (
        <p className="text-xs text-muted-foreground">{snapshotDateLabel}</p>
      ) : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Card
          title="ارزش کل (تومان)"
          value={formatToman(totalValueIrr)}
          action={rateTooltip}
        />
        <Card title="ارزش کل (دلار)" value={formatUsd(totalValueUsd)} />
        <Card
          title="نقدینگی"
          value={cashDisplay}
          className={cashColor.text}
          action={
            <div className="flex gap-1">
              <Button
                type="button"
                size="xs"
                variant={currency === "IRR" ? "default" : "outline"}
                className="h-6 px-2 text-[10px]"
                onClick={() => onCurrencyChange("IRR")}
              >
                تومان
              </Button>
              <Button
                type="button"
                size="xs"
                variant={currency === "USD" ? "default" : "outline"}
                className="h-6 px-2 text-[10px]"
                onClick={() => onCurrencyChange("USD")}
              >
                دلار
              </Button>
            </div>
          }
        />
        <Card
          title="سود/زیان تحقق‌یافته"
          value={formatToman(realizedPnl)}
          className={pnlColor(realizedPnl)}
        />
        <Card
          title="سود/زیان تحقق‌نیافته"
          value={formatToman(unrealizedPnl)}
          className={pnlColor(unrealizedPnl)}
        />
      </div>
    </div>
  )
}
