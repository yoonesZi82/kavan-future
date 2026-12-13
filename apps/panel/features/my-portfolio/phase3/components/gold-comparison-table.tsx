"use client"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { cn } from "@workspace/ui/lib/utils"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { formatJalaliDate, formatPercent } from "@/lib/format"
import { usePortfolioPhase3 } from "@/features/my-portfolio/phase3/hooks"
import { unwrapPhase3 } from "@/features/my-portfolio/phase3/unwrap"
import type { ComparisonSeriesPoint, ComparisonSummary } from "../types"

/** Confirmed query only — do not add other period/asset options. */
export const GOLD_COMPARISON_PARAMS = {
  period: "ALL",
  comparison_asset: "GERAM18",
} as const

function toneClass(n: number | null | undefined): string {
  if (n === null || n === undefined || n === 0) return "text-muted-foreground"
  return n > 0 ? "text-gain" : "text-loss"
}

function isSeriesPoint(value: unknown): value is ComparisonSeriesPoint {
  if (!value || typeof value !== "object") return false
  const row = value as Record<string, unknown>
  return (
    typeof row.date === "string" &&
    typeof row.portfolio_twr_percent === "number" &&
    Number.isFinite(row.portfolio_twr_percent) &&
    typeof row.asset_return_percent === "number" &&
    Number.isFinite(row.asset_return_percent)
  )
}

function SummaryStrip({
  summary,
  assetName,
}: {
  summary: ComparisonSummary
  assetName: string
}) {
  return (
    <div className="space-y-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-3">
      {summary.message ? (
        <p className="text-sm font-medium leading-relaxed text-foreground/90">
          {summary.message}
        </p>
      ) : null}
      <dl className="grid grid-cols-3 gap-2 text-center">
        <div>
          <dt className="text-[10px] text-muted-foreground">بازدهی سبد</dt>
          <dd
            className={cn(
              "mt-0.5 text-sm font-bold tabular-nums",
              toneClass(summary.portfolio_final_return_percent)
            )}
          >
            <bdi dir="ltr">
              {formatPercent(summary.portfolio_final_return_percent)}
            </bdi>
          </dd>
        </div>
        <div>
          <dt className="text-[10px] text-muted-foreground truncate">
            بازدهی {assetName}
          </dt>
          <dd
            className={cn(
              "mt-0.5 text-sm font-bold tabular-nums",
              toneClass(summary.asset_final_return_percent)
            )}
          >
            <bdi dir="ltr">
              {formatPercent(summary.asset_final_return_percent)}
            </bdi>
          </dd>
        </div>
        <div>
          <dt className="text-[10px] text-muted-foreground">اختلاف</dt>
          <dd
            className={cn(
              "mt-0.5 text-sm font-bold tabular-nums",
              toneClass(summary.difference_percent)
            )}
          >
            <bdi dir="ltr">{formatPercent(summary.difference_percent)}</bdi>
          </dd>
        </div>
      </dl>
    </div>
  )
}

/**
 * «مقایسه سبد با طلا» — GET phase3?period=ALL&comparison_asset=GERAM18
 * Columns locked to confirmed series fields only. Does not touch trade CRUD.
 */
export function GoldComparisonTable() {
  const query = usePortfolioPhase3({ ...GOLD_COMPARISON_PARAMS })
  const { data } = unwrapPhase3(query.data)
  const comparison = data.comparison
  const assetName = comparison?.asset_name?.trim() || "طلای ۱۸ عیار"
  const title = `مقایسه سبد با ${assetName}`
  const series = (comparison?.series ?? []).filter(isSeriesPoint)
  const insufficient = data.twr_analysis?.insufficient_data === true

  return (
    <Card className="gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="border-b border-border px-4 py-3">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
        {typeof data.days_count === "number" || data.as_of_date ? (
          <p className="text-[11px] text-muted-foreground">
            {typeof data.days_count === "number"
              ? `${data.days_count.toLocaleString("fa-IR")} روز`
              : null}
            {data.as_of_date
              ? `${typeof data.days_count === "number" ? " · " : ""}تا ${formatJalaliDate(data.as_of_date)}`
              : null}
          </p>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-3 p-0">
        {query.isLoading ? (
          <div className="h-40 animate-pulse bg-muted" />
        ) : query.isError ? (
          <div className="p-4">
            <QueryErrorState
              error={query.error}
              titleOverride="مقایسه با طلا بارگذاری نشد"
              isRetrying={query.isFetching}
              onRetry={() => void query.refetch()}
            />
          </div>
        ) : insufficient ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            داده کافی برای مقایسه نیست
          </p>
        ) : (
          <>
            {comparison?.summary ? (
              <div className="px-4 pt-4">
                <SummaryStrip
                  summary={comparison.summary}
                  assetName={assetName}
                />
              </div>
            ) : null}

            {series.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                سری مقایسه‌ای برای این بازه نیست
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-start">تاریخ</TableHead>
                      <TableHead className="text-start">بازدهی سبد</TableHead>
                      <TableHead className="text-start">
                        بازدهی {assetName}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {series.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell className="tabular-nums">
                          {formatJalaliDate(row.date)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            "font-semibold tabular-nums",
                            toneClass(row.portfolio_twr_percent)
                          )}
                        >
                          <bdi dir="ltr">
                            {formatPercent(row.portfolio_twr_percent)}
                          </bdi>
                        </TableCell>
                        <TableCell
                          className={cn(
                            "font-semibold tabular-nums",
                            toneClass(row.asset_return_percent)
                          )}
                        >
                          <bdi dir="ltr">
                            {formatPercent(row.asset_return_percent)}
                          </bdi>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
