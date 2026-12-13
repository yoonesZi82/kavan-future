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
import { formatJalaliDate, formatPercent, formatToman, formatUsd } from "@/lib/format"
import { buildDailyChangeRows, type DailyChangeRow } from "../build-daily-change-rows"
import type { Phase4Data } from "../types"

function toneClass(n: number | null): string {
  if (n === null || n === 0) return "text-muted-foreground"
  return n > 0 ? "text-gain" : "text-loss"
}

function formatValue(n: number | null, unit: DailyChangeRow["unit"]): string {
  if (unit === "usd") return formatUsd(n)
  return formatToman(n)
}

type DailyChangesTableProps = {
  data: Phase4Data | undefined
  isLoading: boolean
  isFetching: boolean
  error: unknown
  onRetry: () => void
}

export function DailyChangesTable({
  data,
  isLoading,
  isFetching,
  error,
  onRetry,
}: DailyChangesTableProps) {
  const rows = buildDailyChangeRows(data)

  return (
    <Card className="gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="border-b border-border px-4 py-3">
        <CardTitle className="text-sm font-semibold">تغییرات روزانه</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="h-40 animate-pulse bg-muted" />
        ) : error ? (
          <div className="p-4">
            <QueryErrorState
              error={error}
              titleOverride="تغییرات روزانه بارگذاری نشد"
              isRetrying={isFetching}
              onRetry={onRetry}
            />
          </div>
        ) : rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            تغییری برای نمایش نیست
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-start">مورد</TableHead>
                  <TableHead className="text-start">قبلی</TableHead>
                  <TableHead className="text-start">فعلی</TableHead>
                  <TableHead className="text-start">مقدار تغییر</TableHead>
                  <TableHead className="text-start">درصد تغییر</TableHead>
                  <TableHead className="text-start">تاریخ داده</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.label}</TableCell>
                    <TableCell className="tabular-nums">
                      {formatValue(row.previous, row.unit)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatValue(row.current, row.unit)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "font-semibold tabular-nums",
                        toneClass(row.changeAmount)
                      )}
                    >
                      {formatValue(row.changeAmount, row.unit)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "font-semibold tabular-nums",
                        toneClass(row.changePercent)
                      )}
                    >
                      <bdi dir="ltr">{formatPercent(row.changePercent)}</bdi>
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">
                      {formatJalaliDate(row.asOfDate)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
