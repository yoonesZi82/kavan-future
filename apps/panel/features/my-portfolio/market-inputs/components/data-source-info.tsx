"use client"

import { formatJalaliDate, safeText } from "@/lib/format"
import { useMarketInputs } from "../hooks"

/** Tiny muted tooltip / admin-only data source info */
export function DataSourceInfo() {
  const { data } = useMarketInputs()
  if (!data) return null
  const record = data as Record<string, unknown>

  return (
    <p className="text-[10px] leading-4 text-muted-foreground">
      منبع: {safeText(record.usdt_source)} · تاریخ نرخ:{" "}
      {formatJalaliDate(
        typeof record.usdt_as_of_date === "string"
          ? record.usdt_as_of_date
          : null
      )}{" "}
      · روزهای تاریخچه: {safeText(record.historical_usd_days_count)}
    </p>
  )
}
