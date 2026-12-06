"use client"

import { useMemo } from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { goldAccent } from "@/lib/colors"
import { formatJalaliDate, formatPercent } from "@/lib/format"
import { isTradeDay, type TradeImpactChartPoint } from "../types"

export function TradeImpactChart({
  chartData,
}: {
  chartData: TradeImpactChartPoint[] | undefined
}) {
  const data = useMemo(
    () =>
      (chartData ?? []).map((p) => ({
        date: p.date ?? "",
        label: formatJalaliDate(p.date),
        twr: p.twr_percent ?? 0,
        tradeDay: isTradeDay(p),
      })),
    [chartData]
  )

  const tradeDate = data.find((d) => d.tradeDay)?.label

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        داده نمودار موجود نیست.
      </div>
    )
  }

  return (
    <div className="h-56 w-full" role="img" aria-label="نمودار اثر معامله">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="label" tick={{ fontSize: 10 }} minTickGap={20} />
          <YAxis
            tick={{ fontSize: 10 }}
            width={40}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            formatter={(value) => formatPercent(Number(value))}
            labelFormatter={(l) => String(l)}
          />
          {tradeDate ? (
            <ReferenceLine
              x={tradeDate}
              stroke={goldAccent.stroke}
              strokeDasharray="4 4"
              strokeWidth={2}
            />
          ) : null}
          <Line
            type="monotone"
            dataKey="twr"
            stroke={goldAccent.stroke}
            strokeWidth={2}
            dot={(props) => {
              const { cx, cy, payload } = props
              if (!payload?.tradeDay) return <g />
              return (
                <circle
                  cx={cx}
                  cy={cy}
                  r={6}
                  fill={goldAccent.stroke}
                  stroke="#fff"
                  strokeWidth={2}
                />
              )
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
