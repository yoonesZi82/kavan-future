"use client"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { getAssetLabel } from "@/lib/asset-labels"
import { pnlColor } from "@/lib/colors"
import { formatPercent, formatToman, safeText } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"
import type { RealUsdReturns } from "../types"

export function RealUsdReturnsTable({
  data,
}: {
  data: RealUsdReturns | undefined
}) {
  const rows = data?.assets_usd_returns ?? []
  if (!data && rows.length === 0) return null

  return (
    <section className="space-y-3" aria-label="بازدهی دلاری واقعی">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-base font-semibold">بازدهی دلاری واقعی</h2>
        <p className="text-xs text-muted-foreground">
          نرخ مرجع:{" "}
          {data?.current_usd_rate != null
            ? `${formatToman(data.current_usd_rate)} تومان`
            : "—"}
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          داده‌ای برای بازدهی دلاری نیست.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr className="text-right">
                <th className="px-3 py-2 font-medium">دارایی</th>
                <th className="px-3 py-2 font-medium">بازدهی تومانی</th>
                <th className="px-3 py-2 font-medium">تغییر نرخ دلار</th>
                <th className="px-3 py-2 font-medium">بازدهی واقعی دلاری</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const asset = String(row.asset ?? `row-${i}`)
                return (
                  <tr key={asset} className="border-t">
                    <td className="px-3 py-2 font-medium">
                      {getAssetLabel(asset)}
                      {row.message ? (
                        <Tooltip>
                          <TooltipTrigger className="mt-0.5 block cursor-help text-[11px] text-muted-foreground">
                            {safeText(row.message).slice(0, 48)}
                            {(row.message?.length ?? 0) > 48 ? "…" : ""}
                          </TooltipTrigger>
                          <TooltipContent className="max-w-sm text-xs">
                            {row.message}
                          </TooltipContent>
                        </Tooltip>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatPercent(row.toman_return_percent)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatPercent(row.usd_rate_change_percent)}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-2 font-bold tabular-nums",
                        pnlColor(row.usd_return_percent)
                      )}
                    >
                      {formatPercent(row.usd_return_percent)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
