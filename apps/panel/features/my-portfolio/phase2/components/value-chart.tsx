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
import { formatJalaliDate, formatToman, formatUsd } from "@/lib/format"
import type { ValueChart as ValueChartData } from "../types"

export function ValueChart({ chart }: { chart: ValueChartData | undefined }) {
  const currency = (chart?.currency || "USD").toUpperCase()
  const series = chart?.series ?? []
  const data = useMemo(
    () =>
      series.map((p) => ({
        date: p.date,
        value: p.value,
        label: formatJalaliDate(p.date),
      })),
    [series]
  )

  const title =
    currency === "IRR" ? "ارزش سبد به تومان" : "ارزش سبد به دلار"

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        نمودار ارزش در دسترس نیست.
      </div>
    )
  }

  return (
    <div className="space-y-3 rounded-xl border bg-card p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="h-64 w-full" role="img" aria-label={title}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} minTickGap={24} />
            <YAxis
              tick={{ fontSize: 11 }}
              width={72}
              tickFormatter={(v) =>
                currency === "IRR" ? formatToman(v) : formatUsd(v)
              }
            />
            <Tooltip
              formatter={(value) =>
                currency === "IRR"
                  ? formatToman(Number(value))
                  : formatUsd(Number(value))
              }
              labelFormatter={(l) => String(l)}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#0ea5e9"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>تاریخ</th>
            <th>ارزش</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.date}>
              <td>{row.label}</td>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
