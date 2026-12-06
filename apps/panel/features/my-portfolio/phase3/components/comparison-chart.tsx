"use client"

import { useMemo } from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { goldAccent } from "@/lib/colors"
import { formatJalaliDate, formatPercent } from "@/lib/format"
import type { ComparisonSeriesPoint } from "../types"

export function ComparisonChart({
  series,
  assetName,
}: {
  series: ComparisonSeriesPoint[] | undefined
  assetName?: string
}) {
  const data = useMemo(
    () =>
      (series ?? []).map((p) => ({
        date: p.date,
        label: formatJalaliDate(p.date),
        portfolio: p.portfolio_twr_percent ?? 0,
        asset: p.asset_return_percent ?? 0,
      })),
    [series]
  )

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        داده مقایسه موجود نیست.
      </div>
    )
  }

  const title = assetName
    ? `مقایسه با ${assetName}`
    : "مقایسه با بنچمارک"

  return (
    <div className="space-y-2 rounded-xl border bg-card p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="h-64 w-full" role="img" aria-label={title}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} minTickGap={24} />
            <YAxis
              tick={{ fontSize: 11 }}
              width={44}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              formatter={(value, name) => [
                formatPercent(Number(value)),
                name === "portfolio" ? "سبد" : (assetName ?? "بازار"),
              ]}
            />
            <Line
              type="monotone"
              dataKey="portfolio"
              stroke={goldAccent.stroke}
              strokeWidth={2}
              dot={false}
              name="portfolio"
            />
            <Line
              type="monotone"
              dataKey="asset"
              stroke="#64748b"
              strokeWidth={2}
              dot={false}
              name="asset"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>تاریخ</th>
            <th>سبد</th>
            <th>دارایی</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.date}>
              <td>{row.label}</td>
              <td>{row.portfolio}</td>
              <td>{row.asset}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
