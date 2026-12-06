"use client"

import { Button } from "@workspace/ui/components/button"
import { getAssetLabel, getAssetUnit } from "@/lib/asset-labels"
import { pnlColor } from "@/lib/colors"
import { formatPercent, formatQuantity, formatToman } from "@/lib/format"
import type { Phase1Holding } from "../types"
import { cn } from "@workspace/ui/lib/utils"

type HoldingsTableProps = {
  holdings: Phase1Holding[]
  onSell?: (holding: Phase1Holding) => void
}

export function HoldingsTable({ holdings, onSell }: HoldingsTableProps) {
  if (holdings.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        هنوز دارایی بازی ندارید. اولین معامله را ثبت کنید.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-muted/40 text-muted-foreground">
          <tr className="text-right">
            <th className="px-3 py-2 font-medium">دارایی</th>
            <th className="px-3 py-2 font-medium">موجودی</th>
            <th className="px-3 py-2 font-medium">میانگین خرید</th>
            <th className="px-3 py-2 font-medium">قیمت فعلی</th>
            <th className="px-3 py-2 font-medium">ارزش فعلی</th>
            <th className="px-3 py-2 font-medium">سود/زیان</th>
            <th className="px-3 py-2 font-medium">بازدهی</th>
            <th className="px-3 py-2 font-medium">نقدشده</th>
            {onSell ? (
              <th className="px-3 py-2 font-medium">عملیات</th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {holdings.map((row) => (
            <tr key={row.asset} className="border-t">
              <td className="px-3 py-2 font-medium">
                {getAssetLabel(row.asset)}
              </td>
              <td className="px-3 py-2 font-bold tabular-nums">
                {formatQuantity(row.total_quantity, getAssetUnit(row.asset))}
              </td>
              <td className="px-3 py-2 font-bold tabular-nums">
                {formatToman(row.average_cost)}
              </td>
              <td className="px-3 py-2 tabular-nums text-muted-foreground">
                {formatToman(row.current_price)}
              </td>
              <td className="px-3 py-2 font-bold tabular-nums">
                {formatToman(row.market_value_irr)}
              </td>
              <td
                className={cn(
                  "px-3 py-2 font-bold tabular-nums",
                  pnlColor(row.unrealized_pnl_irr)
                )}
              >
                {formatToman(row.unrealized_pnl_irr)}
              </td>
              <td
                className={cn(
                  "px-3 py-2 tabular-nums",
                  pnlColor(row.unrealized_pnl_percent)
                )}
              >
                {formatPercent(row.unrealized_pnl_percent)}
              </td>
              <td
                className={cn(
                  "px-3 py-2 tabular-nums",
                  pnlColor(row.realized_pnl_irr)
                )}
              >
                {formatToman(row.realized_pnl_irr)}
              </td>
              {onSell ? (
                <td className="px-3 py-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onSell(row)}
                  >
                    فروش
                  </Button>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
