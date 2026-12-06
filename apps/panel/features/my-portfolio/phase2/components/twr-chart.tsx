"use client"

import { useMemo } from "react"
import {
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Scatter,
  ComposedChart,
  ReferenceLine,
} from "recharts"
import { getAssetLabel } from "@/lib/asset-labels"
import { goldAccent, transactionTypeColors } from "@/lib/colors"
import { formatJalaliDate, formatPercent } from "@/lib/format"
import { pnlColor } from "@/lib/colors"
import type { TwrOverlays } from "@/features/my-portfolio/phase3/overlays"
import type { TwrChart as TwrChartData, TwrMarker } from "../types"

type Props = {
  chart: TwrChartData | undefined
  daysCount?: number
  onMarkerClick?: (
    transactionId: string | number | undefined,
    marker: TwrMarker
  ) => void
  /** Phase-3 levels/swings layered on phase-2 series. */
  overlays?: TwrOverlays
}

function markerColor(type: string | undefined): string {
  const key = (type || "").toLowerCase() as keyof typeof transactionTypeColors
  if (key === "buy") return "#16a34a"
  if (key === "sell") return "#dc2626"
  if (key === "deposit") return "#0284c7"
  if (key === "withdraw") return "#ea580c"
  return goldAccent.stroke
}

export function TwrChart({
  chart,
  daysCount,
  onMarkerClick,
  overlays,
}: Props) {
  const series = chart?.series ?? []
  const markers = chart?.markers ?? []
  const summary = chart?.summary

  const data = useMemo(
    () =>
      series.map((p) => ({
        date: p.date,
        twr: p.twr_percent,
        label: formatJalaliDate(p.date),
      })),
    [series]
  )

  const markerPoints = useMemo(
    () =>
      markers.map((m, i) => ({
        ...m,
        date: m.date,
        twr:
          series.find((s) => s.date === m.date)?.twr_percent ??
          summary?.end_twr_percent ??
          0,
        _key: `${m.date}-${i}`,
      })),
    [markers, series, summary]
  )

  const swingPoints = useMemo(
    () =>
      (overlays?.swings ?? []).map((s, i) => ({
        date: s.date,
        label: formatJalaliDate(s.date),
        twr: s.twr,
        _key: `swing-${s.date}-${i}`,
      })),
    [overlays?.swings]
  )

  if (daysCount != null && daysCount < 3) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        داده کافی نیست
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        نمودار TWR در دسترس نیست.
      </div>
    )
  }

  const levels = overlays?.levels

  return (
    <div className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">بازدهی وزن‌دهی‌شده زمانی (TWR)</h3>
          {summary?.period_return_percent != null ? (
            <p
              className={`text-2xl font-bold tabular-nums ${pnlColor(summary.period_return_percent)}`}
            >
              {formatPercent(summary.period_return_percent)}
            </p>
          ) : null}
        </div>
        {summary ? (
          <div className="text-xs text-muted-foreground tabular-nums">
            شروع {formatPercent(summary.start_twr_percent)} · پایان{" "}
            {formatPercent(summary.end_twr_percent)} · بیشینه{" "}
            {formatPercent(summary.max_twr_percent)} · کمینه{" "}
            {formatPercent(summary.min_twr_percent)}
          </div>
        ) : null}
      </div>

      <div
        className="h-72 w-full"
        role="img"
        aria-label="نمودار بازدهی وزن‌دهی‌شده زمانی"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} minTickGap={24} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `${v}%`}
              width={48}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null
                const dayMarkers = markers.filter(
                  (m) => formatJalaliDate(m.date) === label || m.date === label
                )
                return (
                  <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow">
                    <p className="font-medium">{String(label)}</p>
                    <p>TWR: {formatPercent(payload[0]?.value as number)}</p>
                    {dayMarkers.map((m, i) => (
                      <div key={i} className="mt-1 border-t pt-1">
                        <p>
                          {transactionTypeColors[
                            (m.type || "") as keyof typeof transactionTypeColors
                          ]?.label ?? m.type}{" "}
                          {m.asset ? getAssetLabel(String(m.asset)) : ""}
                        </p>
                        <p>
                          وزن معامله: {formatPercent(m.trade_weight_percent)}
                        </p>
                        <p>
                          سهم پس از معامله:{" "}
                          {formatPercent(m.asset_weight_after_trade)}
                        </p>
                      </div>
                    ))}
                  </div>
                )
              }}
            />

            {levels?.staticSupport != null ? (
              <ReferenceLine
                y={levels.staticSupport}
                stroke="#16a34a"
                strokeWidth={1.5}
                label={{ value: "حمایت", position: "insideTopLeft", fontSize: 10 }}
              />
            ) : null}
            {levels?.staticResistance != null ? (
              <ReferenceLine
                y={levels.staticResistance}
                stroke="#dc2626"
                strokeWidth={1.5}
                label={{
                  value: "مقاومت",
                  position: "insideTopLeft",
                  fontSize: 10,
                }}
              />
            ) : null}
            {/* Dynamic levels: single values — dashed horizontal fallback. TODO(backend) diagonal geometry */}
            {levels?.dynamicSupport != null ? (
              <ReferenceLine
                y={levels.dynamicSupport}
                stroke="#16a34a"
                strokeDasharray="6 4"
                strokeWidth={1.5}
              />
            ) : null}
            {levels?.dynamicResistance != null ? (
              <ReferenceLine
                y={levels.dynamicResistance}
                stroke="#dc2626"
                strokeDasharray="6 4"
                strokeWidth={1.5}
              />
            ) : null}

            <Line
              type="monotone"
              dataKey="twr"
              stroke={goldAccent.stroke}
              strokeWidth={2}
              dot={false}
              name="TWR"
            />
            <Scatter
              data={markerPoints}
              dataKey="twr"
              fill={goldAccent.stroke}
              shape={(props: {
                cx?: number
                cy?: number
                payload?: (typeof markerPoints)[number]
              }) => {
                const { cx = 0, cy = 0, payload } = props
                const color = markerColor(payload?.type)
                return (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={5}
                    fill={color}
                    stroke="#fff"
                    strokeWidth={1}
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      onMarkerClick?.(
                        payload?.transaction_id,
                        payload as TwrMarker
                      )
                    }
                  />
                )
              }}
            />
            {swingPoints.length > 0 ? (
              <Scatter
                data={swingPoints}
                dataKey="twr"
                fill={goldAccent.stroke}
                shape={(props: { cx?: number; cy?: number }) => {
                  const { cx = 0, cy = 0 } = props
                  return (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={7}
                      fill={goldAccent.stroke}
                      fillOpacity={0.85}
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  )
                }}
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <table className="sr-only">
        <caption>جدول داده‌های TWR</caption>
        <thead>
          <tr>
            <th>تاریخ</th>
            <th>درصد</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.date}>
              <td>{row.label}</td>
              <td>{row.twr}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
