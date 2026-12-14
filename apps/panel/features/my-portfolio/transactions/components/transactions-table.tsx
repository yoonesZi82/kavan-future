"use client"

import { useMemo, useState } from "react"
import { LineChartIcon, Trash2Icon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { getAssetLabel, getAssetUnit } from "@/lib/asset-labels"
import {
  transactionTypeColors,
  type TransactionType,
} from "@/lib/colors"
import {
  formatJalaliDate,
  formatQuantity,
  formatToman,
  safeText,
  truncate,
} from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"
import { paginateRows } from "../pagination"
import type { PortfolioTransaction } from "../types"

export type TransactionsTableProps = {
  rows: PortfolioTransaction[]
  onRowClick?: (id: string | number) => void
  onEdit?: (tx: PortfolioTransaction) => void
  /** Per-row chart button (trade impact on portfolio performance). */
  onImpact?: (id: string | number) => void
  /** Per-row delete button. */
  onDelete?: (tx: PortfolioTransaction) => void
  pageSize?: number
  /** Optional controlled pagination; defaults to internal client paging. */
  page?: number
  onPageChange?: (page: number) => void
}

export function TransactionsTable({
  rows,
  onRowClick,
  onEdit,
  onImpact,
  onDelete,
  pageSize = 10,
  page: controlledPage,
  onPageChange,
}: TransactionsTableProps) {
  const [internalPage, setInternalPage] = useState(1)
  const page = controlledPage ?? internalPage
  const setPage = onPageChange ?? setInternalPage

  const { pageRows, total, totalPages } = useMemo(
    () => paginateRows(rows, { page, pageSize }),
    [rows, page, pageSize]
  )

  const hasActions = Boolean(onEdit || onImpact || onDelete)

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        تراکنشی ثبت نشده است.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-muted/40 text-muted-foreground">
            <tr className="text-right">
              <th className="px-3 py-2 font-medium">تاریخ</th>
              <th className="px-3 py-2 font-medium">نوع</th>
              <th className="px-3 py-2 font-medium">دارایی</th>
              <th className="px-3 py-2 font-medium">مقدار</th>
              <th className="px-3 py-2 font-medium">قیمت واحد</th>
              <th className="px-3 py-2 font-medium">مبلغ کل</th>
              <th className="px-3 py-2 font-medium">یادداشت</th>
              {hasActions ? (
                <th className="px-3 py-2 font-medium">عملیات</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((tx) => {
              const type = tx.transaction_type as TransactionType
              const colors = transactionTypeColors[type]
              const notes = tx.notes
              return (
                <tr
                  key={tx.id}
                  className={cn(
                    "border-t",
                    onRowClick && "cursor-pointer hover:bg-muted/30"
                  )}
                  onClick={() => onRowClick?.(tx.id)}
                >
                  <td className="px-3 py-2">
                    {formatJalaliDate(tx.transaction_date)}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={cn(
                        "inline-flex rounded-md border px-2 py-0.5 text-xs font-medium",
                        colors?.bg,
                        colors?.text,
                        colors?.border
                      )}
                    >
                      {colors?.label ?? safeText(tx.transaction_type)}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    {tx.asset ? getAssetLabel(tx.asset) : "—"}
                  </td>
                  <td className="px-3 py-2 tabular-nums text-muted-foreground">
                    {tx.quantity != null
                      ? formatQuantity(tx.quantity, getAssetUnit(tx.asset))
                      : "—"}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {formatToman(tx.price_per_unit)}
                  </td>
                  <td className="px-3 py-2 font-medium tabular-nums">
                    {formatToman(tx.total_amount)}
                  </td>
                  <td className="px-3 py-2">
                    {notes ? (
                      <Tooltip>
                        <TooltipTrigger className="cursor-help">
                          {truncate(notes, 40)}
                        </TooltipTrigger>
                        <TooltipContent className="max-w-sm">
                          {notes}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      "—"
                    )}
                  </td>
                  {hasActions ? (
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1">
                        {onEdit ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              onEdit(tx)
                            }}
                          >
                            ویرایش
                          </Button>
                        ) : null}
                        {onImpact ? (
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            title="نمودار تاثیر روی عملکرد سبد"
                            onClick={(e) => {
                              e.stopPropagation()
                              onImpact(tx.id)
                            }}
                          >
                            <LineChartIcon className="size-3.5" aria-hidden />
                            <span className="sr-only">
                              نمودار تاثیر روی عملکرد سبد
                            </span>
                          </Button>
                        ) : null}
                        {onDelete ? (
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            title="حذف تراکنش"
                            className="text-loss hover:bg-loss/10 hover:text-loss"
                            onClick={(e) => {
                              e.stopPropagation()
                              onDelete(tx)
                            }}
                          >
                            <Trash2Icon className="size-3.5" aria-hidden />
                            <span className="sr-only">حذف تراکنش</span>
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  ) : null}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {total} تراکنش — صفحه {page} از {totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            قبلی
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            بعدی
          </Button>
        </div>
      </div>
    </div>
  )
}

/** @deprecated Prefer `rows` prop — alias for older call sites. */
export function TransactionsTableLegacy({
  transactions,
}: {
  transactions: PortfolioTransaction[]
}) {
  return <TransactionsTable rows={transactions} />
}
