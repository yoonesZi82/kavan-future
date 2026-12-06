"use client"

import { useMemo } from "react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { getAssetLabel } from "@/lib/asset-labels"
import { formatJalaliDate, formatPercent } from "@/lib/format"

const COLORS = [
  "#d4a017",
  "#0ea5e9",
  "#16a34a",
  "#a855f7",
  "#ea580c",
  "#64748b",
]

/** evolution_by_date: date -> { asset: weight } — shape loosely typed. TODO(backend) */
export function AllocationAreaChart({
  evolutionByDate,
}: {
  evolutionByDate: unknown
}) {
  const { data, keys } = useMemo(() => {
    if (!evolutionByDate || typeof evolutionByDate !== "object") {
      return { data: [] as Record<string, string | number>[], keys: [] as string[] }
    }

    // Array form: [{ date, ...weights }]
    if (Array.isArray(evolutionByDate)) {
      const rows = evolutionByDate as Record<string, unknown>[]
      const keySet = new Set<string>()
      const mapped = rows.map((row) => {
        const out: Record<string, string | number> = {
          date: String(row.date ?? ""),
          label: formatJalaliDate(String(row.date ?? "")),
        }
        for (const [k, v] of Object.entries(row)) {
          if (k === "date") continue
          if (typeof v === "number") {
            keySet.add(k)
            out[k] = v
          }
        }
        return out
      })
      return { data: mapped, keys: [...keySet] }
    }

    // Record form: { "2024-01-01": { GOLD: 30, CASH: 70 } }
    const record = evolutionByDate as Record<string, Record<string, number>>
    const keySet = new Set<string>()
    const mapped = Object.entries(record)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, weights]) => {
        const out: Record<string, string | number> = {
          date,
          label: formatJalaliDate(date),
        }
        if (weights && typeof weights === "object") {
          for (const [k, v] of Object.entries(weights)) {
            if (typeof v === "number") {
              keySet.add(k)
              out[k] = v
            }
          }
        }
        return out
      })
    return { data: mapped, keys: [...keySet] }
  }, [evolutionByDate])

  if (data.length === 0 || keys.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        روند تخصیص در دسترس نیست.
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card p-4">
      <h3 className="mb-2 text-sm font-semibold">روند ترکیب دارایی‌ها</h3>
      <div
        className="h-56 w-full"
        role="img"
        aria-label="نمودار روند تخصیص دارایی"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} minTickGap={24} />
            <YAxis
              tick={{ fontSize: 11 }}
              width={40}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              formatter={(value, name) => [
                formatPercent(Number(value)),
                getAssetLabel(String(name)),
              ]}
            />
            {keys.map((key, i) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                stackId="1"
                stroke={COLORS[i % COLORS.length]}
                fill={COLORS[i % COLORS.length]}
                fillOpacity={0.55}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
