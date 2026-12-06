"use client"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { goldAccent } from "@/lib/colors"
import { cn } from "@workspace/ui/lib/utils"
import {
  PERIOD_TABS,
  type PortfolioCurrency,
  type PortfolioPeriod,
} from "../../state"

type Props = {
  period: PortfolioPeriod
  currency: PortfolioCurrency
  startDate?: string
  endDate?: string
  onPeriodChange: (period: PortfolioPeriod) => void
  onCurrencyChange: (currency: PortfolioCurrency) => void
  onCustomDatesChange: (start?: string, end?: string) => void
}

export function PeriodCurrencyControls({
  period,
  currency,
  startDate,
  endDate,
  onPeriodChange,
  onCurrencyChange,
  onCustomDatesChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div
        className="flex flex-wrap gap-1"
        role="tablist"
        aria-label="بازه زمانی"
      >
        {PERIOD_TABS.map((tab) => {
          const active = tab.value === period
          return (
            <Button
              key={tab.value}
              type="button"
              size="sm"
              role="tab"
              aria-selected={active}
              variant={active ? "default" : "outline"}
              className={cn(
                active && goldAccent.bg,
                active && goldAccent.text,
                active && goldAccent.border,
                active && "border"
              )}
              onClick={() => onPeriodChange(tab.value)}
            >
              {tab.label}
            </Button>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {period === "CUSTOM" ? (
          <>
            <Input
              type="date"
              aria-label="از تاریخ"
              value={startDate ?? ""}
              onValueChange={(v) => onCustomDatesChange(v || undefined, endDate)}
              className="h-8 w-auto"
            />
            <Input
              type="date"
              aria-label="تا تاریخ"
              value={endDate ?? ""}
              onValueChange={(v) =>
                onCustomDatesChange(startDate, v || undefined)
              }
              className="h-8 w-auto"
            />
          </>
        ) : null}
        <div className="flex gap-1 rounded-lg border p-0.5">
          <Button
            type="button"
            size="sm"
            variant={currency === "IRR" ? "default" : "ghost"}
            onClick={() => onCurrencyChange("IRR")}
          >
            تومان
          </Button>
          <Button
            type="button"
            size="sm"
            variant={currency === "USD" ? "default" : "ghost"}
            onClick={() => onCurrencyChange("USD")}
          >
            دلار
          </Button>
        </div>
      </div>
    </div>
  )
}
