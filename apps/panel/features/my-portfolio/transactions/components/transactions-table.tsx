"use client"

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
import type { PortfolioTransaction } from "../types"

export function TransactionsTable({
  transactions,
}: {
  transactions: PortfolioTransaction[]
}) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        تراکنشی ثبت نشده است.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-muted/40 text-muted-foreground">
          <tr className="text-right">
            <th className="px-3 py-2 font-medium">نوع</th>
            <th className="px-3 py-2 font-medium">مقدار و قیمت</th>
            <th className="px-3 py-2 font-medium">تاریخ</th>
            <th className="px-3 py-2 font-medium">دارایی</th>
            <th className="px-3 py-2 font-medium">یادداشت</th>
            <th className="px-3 py-2 font-medium">مبلغ کل</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const type = tx.transaction_type as TransactionType
            const colors = transactionTypeColors[type]
            const notes = tx.notes
            return (
              <tr key={tx.id} className="border-t">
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
                <td className="px-3 py-2 tabular-nums text-muted-foreground">
                  {tx.quantity != null
                    ? `${formatQuantity(tx.quantity, getAssetUnit(tx.asset))} @ ${formatToman(tx.price_per_unit)}`
                    : "—"}
                </td>
                <td className="px-3 py-2">
                  {formatJalaliDate(tx.transaction_date)}
                </td>
                <td className="px-3 py-2">
                  {tx.asset ? getAssetLabel(tx.asset) : "—"}
                </td>
                <td className="px-3 py-2">
                  {notes ? (
                    <Tooltip>
                      <TooltipTrigger className="cursor-help">
                        {truncate(notes, 40)}
                      </TooltipTrigger>
                      <TooltipContent className="max-w-sm">{notes}</TooltipContent>
                    </Tooltip>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2 font-medium tabular-nums">
                  {formatToman(tx.total_amount)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
