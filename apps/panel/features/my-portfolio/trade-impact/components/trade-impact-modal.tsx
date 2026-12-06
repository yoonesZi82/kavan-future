"use client"

import dynamic from "next/dynamic"
import { useEffect } from "react"
import { Button } from "@workspace/ui/components/button"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { getAssetLabel } from "@/lib/asset-labels"
import {
  transactionTypeColors,
  type TransactionType,
} from "@/lib/colors"
import { deltaArrow, deltaTextClass } from "@/lib/delta"
import { formatJalaliDate, formatPercent } from "@/lib/format"
import { pnlColor } from "@/lib/colors"
import { toApiError } from "@/lib/api/errors"
import { useTradeImpact } from "../hooks"

const TradeImpactChart = dynamic(
  () =>
    import("./trade-impact-chart").then((m) => m.TradeImpactChart),
  { ssr: false, loading: () => <div className="h-56 animate-pulse rounded-xl bg-muted" /> }
)

type Props = {
  open: boolean
  transactionId: string | number | null
  onOpenChange: (open: boolean) => void
}

export function TradeImpactModal({
  open,
  transactionId,
  onOpenChange,
}: Props) {
  const query = useTradeImpact(open ? transactionId : null)
  const data = query.data

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onOpenChange])

  if (!open) return null

  const type = (data?.transaction_type || "") as TransactionType
  const typeLabel =
    transactionTypeColors[type]?.label ?? data?.transaction_type ?? "معامله"
  const assetLabel = data?.asset ? getAssetLabel(String(data.asset)) : ""
  const title = `تحلیل ${typeLabel}${assetLabel ? ` ${assetLabel}` : ""}`

  const is404 =
    query.isError && toApiError(query.error).status === 404

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={() => onOpenChange(false)}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border bg-card p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {query.isLoading ? (
          <div className="space-y-3">
            <div className="h-8 w-1/2 animate-pulse rounded bg-muted" />
            <div className="h-56 animate-pulse rounded-xl bg-muted" />
            <div className="h-24 animate-pulse rounded-xl bg-muted" />
          </div>
        ) : is404 ? (
          <div className="space-y-4 text-center">
            <p className="text-sm font-medium">تراکنش پیدا نشد</p>
            <Button type="button" onClick={() => onOpenChange(false)}>
              بستن
            </Button>
          </div>
        ) : query.isError ? (
          <QueryErrorState
            error={query.error}
            titleOverride="بارگذاری اثر معامله ناموفق بود"
            isRetrying={query.isFetching}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <div className="space-y-5">
            <header className="space-y-1">
              <h2 className="text-lg font-bold">{title}</h2>
              <p className="text-xs text-muted-foreground">
                {formatJalaliDate(data?.transaction_date)}
              </p>
              {data?.window ? (
                <p className="text-xs text-muted-foreground">
                  بازه: {formatJalaliDate(data.window.start_date)} تا{" "}
                  {formatJalaliDate(data.window.end_date)}
                </p>
              ) : null}
            </header>

            <TradeImpactChart chartData={data?.chart_data} />

            {data?.twr_summary ? (
              <div className="rounded-xl border p-4">
                <p className="text-xs text-muted-foreground">خلاصه TWR</p>
                <p className="mt-1 text-sm tabular-nums">
                  {formatPercent(data.twr_summary.twr_before)} ←{" "}
                  {formatPercent(data.twr_summary.twr_after)}
                </p>
                <p
                  className={`mt-2 text-xl font-bold tabular-nums ${deltaTextClass(data.twr_summary.difference)}`}
                >
                  {deltaArrow(data.twr_summary.difference)}{" "}
                  {formatPercent(data.twr_summary.difference)}
                </p>
                {data.twr_summary.message ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {data.twr_summary.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            {data?.impact_analysis ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <ImpactCard
                  title="حجم معامله"
                  value={formatPercent(
                    data.impact_analysis.trade_weight_percent
                  )}
                  message={data.impact_analysis.weight_message}
                />
                <ImpactCard
                  title="سهم دارایی پس از معامله"
                  value={formatPercent(
                    data.impact_analysis.asset_weight_after_trade_percent
                  )}
                  message={data.impact_analysis.asset_weight_message}
                />
                <ImpactCard
                  title="تأثیر بر سبد"
                  value={formatPercent(
                    data.impact_analysis.impact_on_portfolio_percent
                  )}
                  message={data.impact_analysis.impact_message}
                  emphasize
                  valueClass={pnlColor(
                    data.impact_analysis.impact_on_portfolio_percent
                  )}
                />
              </div>
            ) : null}

            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                بستن
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ImpactCard({
  title,
  value,
  message,
  emphasize,
  valueClass,
}: {
  title: string
  value: string
  message?: string
  emphasize?: boolean
  valueClass?: string
}) {
  return (
    <div
      className={`rounded-xl border p-3 ${emphasize ? "border-amber-500/40 bg-amber-500/5" : ""}`}
    >
      <p className="text-xs text-muted-foreground">{title}</p>
      <p className={`mt-1 text-lg font-bold tabular-nums ${valueClass ?? ""}`}>
        {value}
      </p>
      {message ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{message}</p>
      ) : null}
    </div>
  )
}
