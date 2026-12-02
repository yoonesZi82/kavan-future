"use client"

import { cashColor, pnlColor } from "@/lib/colors"
import { formatToman, formatUsd } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"

type KpiCardsProps = {
  totalValueIrr?: number
  totalValueUsd?: number
  cashIrr?: number
  realizedPnl?: number
  unrealizedPnl?: number
}

function Card({
  title,
  value,
  className,
}: {
  title: string
  value: string
  className?: string
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{title}</p>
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
  realizedPnl,
  unrealizedPnl,
}: KpiCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <Card title="ارزش کل (تومان)" value={formatToman(totalValueIrr)} />
      <Card title="ارزش کل (دلار)" value={formatUsd(totalValueUsd)} />
      <Card
        title="نقدینگی"
        value={formatToman(cashIrr)}
        className={cashColor.text}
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
  )
}
