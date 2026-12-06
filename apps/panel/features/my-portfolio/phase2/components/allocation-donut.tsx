"use client"

import { useMemo } from "react"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { getAssetLabel } from "@/lib/asset-labels"
import { formatPercent } from "@/lib/format"
import type { HoldingsBreakdownItem } from "../types"

const COLORS = [
  "#d4a017",
  "#0ea5e9",
  "#16a34a",
  "#a855f7",
  "#ea580c",
  "#64748b",
]

export function AllocationDonut({
  breakdown,
}: {
  breakdown: HoldingsBreakdownItem[] | undefined
}) {
  const data = useMemo(() => {
    if (!breakdown?.length) return []
    return breakdown.map((item, i) => {
      const asset = String(item.asset ?? item.label ?? `item-${i}`)
      const percent =
        typeof item.percent === "number"
          ? item.percent
          : typeof item.weight_percent === "number"
            ? item.weight_percent
            : typeof item.value === "number"
              ? item.value
              : 0
      return {
        name: getAssetLabel(asset),
        value: percent,
        color: COLORS[i % COLORS.length],
      }
    })
  }, [breakdown])

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        تخصیص دارایی موجود نیست.
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card p-4">
      <h3 className="mb-2 text-sm font-semibold">ترکیب سبد</h3>
      <div className="h-56 w-full" role="img" aria-label="دونات ترکیب سبد">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatPercent(Number(value))}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 space-y-1 text-xs">
        {data.map((d) => (
          <li key={d.name} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span
                className="inline-block size-2 rounded-full"
                style={{ background: d.color }}
              />
              {d.name}
            </span>
            <span className="tabular-nums">{formatPercent(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
