import { Button } from "@workspace/ui/components/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { cn } from "@workspace/ui/lib/utils"
import { getAssetUnit } from "@/lib/asset-labels"
import { formatPercent, formatQuantity, formatToman } from "@/lib/format"
import type { HoldingRow } from "../view-model"

type HoldingsTableProps = {
  rows: readonly HoldingRow[]
  emptyMessage: string
  onEdit: (asset: string) => void
  onSell: (asset: string) => void
}

function pnlTone(n: number): string {
  if (n > 0) return "text-gain"
  if (n < 0) return "text-loss"
  return "text-muted-foreground"
}

export function HoldingsTable({
  rows,
  emptyMessage,
  onEdit,
  onSell,
}: HoldingsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="text-start">دارایی</TableHead>
          <TableHead className="text-start">قیمت خرید</TableHead>
          <TableHead className="text-start">تعداد</TableHead>
          <TableHead className="text-start">ارزش</TableHead>
          <TableHead className="text-start">قیمت فعلی</TableHead>
          <TableHead className="text-start">سود و زیان</TableHead>
          <TableHead className="text-start">٪</TableHead>
          <TableHead className="text-start">عملیات</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={8}
              className="h-24 text-center text-muted-foreground"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => {
            const h = row.holding
            return (
              <TableRow key={row.asset}>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-background"
                      style={{ backgroundColor: row.accent }}
                      aria-hidden
                    >
                      {row.glyph}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {row.name}
                      </span>
                      <span
                        className="block text-[11px] text-muted-foreground"
                        dir="ltr"
                      >
                        {row.subLabel}
                      </span>
                    </span>
                  </span>
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatToman(h.average_cost)}
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatQuantity(h.total_quantity, getAssetUnit(row.asset))}
                </TableCell>
                <TableCell className="font-medium tabular-nums">
                  {formatToman(h.market_value_irr)}
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatToman(h.current_price)}
                </TableCell>
                <TableCell
                  className={cn(
                    "font-semibold tabular-nums",
                    pnlTone(h.unrealized_pnl_irr)
                  )}
                >
                  {formatToman(h.unrealized_pnl_irr)}
                </TableCell>
                <TableCell
                  className={cn(
                    "font-semibold tabular-nums",
                    pnlTone(h.unrealized_pnl_percent)
                  )}
                >
                  <bdi dir="ltr">{formatPercent(h.unrealized_pnl_percent)}</bdi>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(row.asset)}
                    >
                      ویرایش
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-loss/40 text-loss hover:bg-loss/10 hover:text-loss"
                      onClick={() => onSell(row.asset)}
                    >
                      فروش
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })
        )}
      </TableBody>
    </Table>
  )
}
