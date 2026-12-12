"use client"

import { useMemo } from "react"
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js"
import { Line } from "react-chartjs-2"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { formatJalaliDate, formatToman, formatUsd } from "@/lib/format"
import type { ValueChart } from "../phase2/types"
import type { PortfolioCurrency, PortfolioPeriod } from "../state"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
)

const RANGES: readonly { id: PortfolioPeriod; label: string }[] = [
  { id: "1D", label: "۱ روز" },
  { id: "1W", label: "۱ هفته" },
  { id: "1M", label: "۱ ماه" },
  { id: "3M", label: "۳ ماه" },
  { id: "6M", label: "۶ ماه" },
  { id: "1Y", label: "۱ سال" },
  { id: "ALL", label: "همه" },
]

const CURRENCIES: readonly { id: PortfolioCurrency; label: string }[] = [
  { id: "IRR", label: "تومان" },
  { id: "USD", label: "دلار" },
]

const compact = new Intl.NumberFormat("fa-IR", {
  notation: "compact",
  maximumFractionDigits: 1,
})

type PerformanceChartProps = {
  chart: ValueChart | undefined
  period: PortfolioPeriod
  currency: PortfolioCurrency
  onPeriodChange: (period: PortfolioPeriod) => void
  onCurrencyChange: (currency: PortfolioCurrency) => void
  isLoading: boolean
  isFetching: boolean
  error: unknown
  onRetry: () => void
}

export function PerformanceChart({
  chart,
  period,
  currency,
  onPeriodChange,
  onCurrencyChange,
  isLoading,
  isFetching,
  error,
  onRetry,
}: PerformanceChartProps) {
  const series = useMemo(() => chart?.series ?? [], [chart?.series])
  const shownCurrency: PortfolioCurrency =
    chart?.currency === "IRR" || chart?.currency === "USD"
      ? chart.currency
      : currency

  const data: ChartData<"line"> = useMemo(
    () => ({
      labels: series.map((point) => formatJalaliDate(point.date)),
      datasets: [
        {
          data: series.map((point) => point.value),
          borderColor: "#38bdf8",
          backgroundColor: "#38bdf822",
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 3,
          pointBackgroundColor: "#38bdf8",
          // Sharp corners like trading charts — no Bezier smoothing.
          tension: 0,
          fill: true,
        },
      ],
    }),
    [series]
  )

  const options: ChartOptions<"line"> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          rtl: true,
          callbacks: {
            label: (ctx) => {
              const value = ctx.parsed.y
              if (value == null) return ""
              return shownCurrency === "USD"
                ? formatUsd(value)
                : `${formatToman(value)} تومان`
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: "#94a3b8",
            font: { size: 10 },
            maxRotation: 0,
            maxTicksLimit: 7,
          },
          border: { display: false },
        },
        y: {
          grid: { color: "rgba(128,128,128,0.15)" },
          ticks: {
            color: "#94a3b8",
            font: { size: 10 },
            callback: (value) =>
              typeof value === "number" ? compact.format(value) : value,
          },
          border: { display: false },
        },
      },
    }),
    [shownCurrency]
  )

  return (
    <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="shrink-0 gap-3 border-b border-border px-4 py-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle className="text-sm font-semibold">عملکرد سبد</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1">
              {RANGES.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={period === item.id ? "default" : "ghost"}
                  className={cn(
                    "h-7 px-2.5 text-[11px]",
                    period !== item.id && "text-muted-foreground"
                  )}
                  onClick={() => onPeriodChange(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
            <div className="flex gap-1 border-s border-border ps-2">
              {CURRENCIES.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={currency === item.id ? "secondary" : "ghost"}
                  className={cn(
                    "h-7 px-2.5 text-[11px]",
                    currency !== item.id && "text-muted-foreground"
                  )}
                  onClick={() => onCurrencyChange(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 px-3 py-3">
        <div className="h-full min-h-[240px]">
          {isLoading ? (
            <div className="h-full animate-pulse rounded-xl bg-muted" />
          ) : error ? (
            <QueryErrorState
              error={error}
              titleOverride="نمودار عملکرد بارگذاری نشد"
              isRetrying={isFetching}
              onRetry={onRetry}
            />
          ) : series.length === 0 ? (
            <p className="flex h-full items-center justify-center text-xs text-muted-foreground">
              برای این بازه داده‌ای وجود ندارد
            </p>
          ) : (
            <Line data={data} options={options} />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
