"use client"

import { useMemo } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { formatRelativeTime, safeText } from "@/lib/format"
import { usePortfolioPhase2 } from "@/features/my-portfolio/phase2/hooks"
import { Button } from "@workspace/ui/components/button"

const PERIODS = ["1D", "1W", "1M", "3M", "6M", "1Y", "YTD", "ALL", "CUSTOM"]

/**
 * Phase 2 surface — filters synced to URL.
 * Chart series typed loosely until backend shapes are confirmed.
 */
export function DollarPerformanceGrid() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const period = searchParams.get("period") || "1M"
  const currency = (searchParams.get("currency") || "USD") as "USD" | "IRR"

  const params = useMemo(
    () => ({
      period,
      currency,
      start_date: searchParams.get("start_date") || undefined,
      end_date: searchParams.get("end_date") || undefined,
    }),
    [period, currency, searchParams]
  )

  const { data, isLoading, isError, error, refetch, isFetching } =
    usePortfolioPhase2(params)

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString())
    next.set(key, value)
    router.replace(`${pathname}?${next.toString()}`)
  }

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />
  }

  if (isError) {
    return (
      <QueryErrorState
        error={error}
        titleOverride="تحلیل عملکرد بارگذاری نشد"
        isRetrying={isFetching}
        onRetry={() => void refetch()}
      />
    )
  }

  const lastSynced =
    data && typeof data.last_synced_at === "string"
      ? data.last_synced_at
      : undefined
  const payload =
    data && typeof data.data === "object" && data.data
      ? (data.data as Record<string, unknown>)
      : (data ?? {})

  const alerts = Array.isArray(payload.alerts) ? payload.alerts : []
  const stats =
    payload.statistics && typeof payload.statistics === "object"
      ? (payload.statistics as Record<string, unknown>)
      : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">عملکرد سبد (فاز ۲)</h1>
          <p className="text-xs text-muted-foreground">
            آخرین همگام‌سازی:{" "}
            {lastSynced ? formatRelativeTime(lastSynced) : "—"}
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          به‌روزرسانی
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            className={`rounded-md border px-2 py-1 text-xs ${period === p ? "bg-primary/10 border-primary" : ""}`}
            onClick={() => setParam("period", p)}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          className={`rounded-md border px-2 py-1 text-xs ${currency === "USD" ? "bg-primary/10" : ""}`}
          onClick={() => setParam("currency", "USD")}
        >
          USD
        </button>
        <button
          type="button"
          className={`rounded-md border px-2 py-1 text-xs ${currency === "IRR" ? "bg-primary/10" : ""}`}
          onClick={() => setParam("currency", "IRR")}
        >
          IRR
        </button>
      </div>

      <section className="rounded-xl border p-4">
        <h2 className="mb-2 text-sm font-semibold">هشدارها</h2>
        {alerts.length === 0 ? (
          <p className="text-sm text-muted-foreground">هشداری نیست.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {alerts.map((alert, idx) => {
              const item =
                alert && typeof alert === "object"
                  ? (alert as Record<string, unknown>)
                  : {}
              const kind = String(item.type ?? "")
              const color =
                kind === "drawdown"
                  ? "text-loss"
                  : kind === "decoupling_negative"
                    ? "text-orange-600"
                    : kind === "decoupling_positive"
                      ? "text-gain"
                      : ""
              return (
                <li key={idx} className={color}>
                  {safeText(item.message ?? JSON.stringify(item))}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {stats ? (
        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border p-3 text-sm">
            روزهای مثبت: {safeText(stats.win_days)}
          </div>
          <div className="rounded-xl border p-3 text-sm">
            روزهای منفی: {safeText(stats.lose_days)}
          </div>
          <div className="rounded-xl border p-3 text-sm">
            بیشترین افت: {safeText(stats.max_drawdown_percent)}
          </div>
        </section>
      ) : null}

      <p className="text-xs text-muted-foreground">
        نمودارهای TWR/ارزش به‌صورت lazy بعد از تثبیت شکل سری‌ها اضافه می‌شوند.
        {/* TODO(backend): tighten twr_chart / value_chart shapes */}
      </p>
    </div>
  )
}
