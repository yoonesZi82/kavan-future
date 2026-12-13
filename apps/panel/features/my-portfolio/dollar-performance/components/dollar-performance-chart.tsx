"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type ScriptableContext,
} from "chart.js"
import { Chart } from "react-chartjs-2"
import { FakeDataBadge } from "@/features/my-portfolio/components/fake-data-badge"
import {
  ArrowDownIcon,
  ArrowUpIcon,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import {
  CHART_MARKERS,
  PERFORMANCE_POINTS,
  RANGE_OPTIONS,
} from "../mock-data"
import type {
  ChartMarker,
  ChartPoint,
  ChartTradeRow,
  MarkerKind,
  PerformanceRange,
} from "../types"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
)

type ExternalTooltipState = {
  opacity: number
  /** Viewport X of the marker anchor */
  left: number
  /** Viewport Y of the marker anchor */
  top: number
  datetime: string
  trades: readonly ChartTradeRow[]
}

type MarkerPos = {
  key: string
  marker: ChartMarker
  left: number
  top: number
}

const RANGE_SLICE: Record<PerformanceRange, number> = {
  "1M": 8,
  "3M": 16,
  "6M": 20,
  "1Y": 24,
  ALL: 24,
}

const MARKER_COLOR: Record<MarkerKind, string> = {
  buy: "#22c55e",
  sell: "#ef4444",
  deposit: "#38bdf8",
  withdraw: "#fbbf24",
}

function slicePoints(range: PerformanceRange): readonly ChartPoint[] {
  return PERFORMANCE_POINTS.slice(-RANGE_SLICE[range])
}

function ExternalTradeTooltip({ state }: { state: ExternalTooltipState }) {
  const tipRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState({ left: 0, top: 0, placed: false })

  useLayoutEffect(() => {
    if (state.opacity === 0 || !tipRef.current) {
      setCoords((prev) => (prev.placed ? { left: 0, top: 0, placed: false } : prev))
      return
    }

    const tip = tipRef.current
    const tipWidth = tip.offsetWidth
    const tipHeight = tip.offsetHeight
    const gap = 14
    const pad = 8

    let left = state.left - tipWidth / 2
    let top = state.top - tipHeight - gap

    // * Flip below marker when there isn't room above
    if (top < pad) {
      top = state.top + gap
    }

    left = Math.min(
      Math.max(left, pad),
      window.innerWidth - tipWidth - pad
    )
    top = Math.min(
      Math.max(top, pad),
      window.innerHeight - tipHeight - pad
    )

    setCoords({ left, top, placed: true })
  }, [state.left, state.opacity, state.top, state.trades])

  if (state.opacity === 0 || state.trades.length === 0) return null
  if (typeof document === "undefined") return null

  return createPortal(
    <div
      ref={tipRef}
      className="pointer-events-none fixed z-[100] min-w-[280px] rounded-xl border border-border bg-popover/95 p-3 shadow-xl backdrop-blur-sm"
      style={{
        left: coords.left,
        top: coords.top,
        opacity: coords.placed ? state.opacity : 0,
      }}
    >
      <p className="mb-2 text-center text-[11px] font-bold tabular-nums text-muted-foreground">
        {state.datetime}
      </p>
      <table className="w-full overflow-hidden rounded-lg text-[11px]">
        <thead>
          <tr className="border-b border-border/70 bg-muted/60 text-muted-foreground">
            <th className="bg-muted/60 px-1.5 py-1.5 text-start font-semibold">
              دارایی
            </th>
            <th className="bg-muted/60 px-1.5 py-1.5 text-start font-semibold">
              نوع معامله
            </th>
            <th className="bg-muted/60 px-1.5 py-1.5 text-start font-semibold">
              سهم از سبد
            </th>
            <th className="bg-muted/60 px-1.5 py-1.5 text-start font-semibold">
              مقدار پس از معامله
            </th>
          </tr>
        </thead>
        <tbody>
          {state.trades.map((trade) => (
            <tr
              key={`${trade.asset}-${trade.type}`}
              className="align-middle odd:bg-muted/25 even:bg-muted/10"
            >
              <td className="px-1.5 py-1.5 font-semibold">{trade.asset}</td>
              <td className="px-1.5 py-1.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                    trade.type === "buy"
                      ? "bg-gain/15 text-gain"
                      : "bg-loss/15 text-loss"
                  )}
                >
                  {trade.type === "buy" ? (
                    <ArrowUpIcon className="size-2.5" aria-hidden />
                  ) : (
                    <ArrowDownIcon className="size-2.5" aria-hidden />
                  )}
                  {trade.type === "buy" ? "خرید" : "فروش"}
                </span>
              </td>
              <td className="px-1.5 py-1.5 font-medium tabular-nums">
                {trade.sharePercent}%
              </td>
              <td className="px-1.5 py-1.5 font-medium tabular-nums">
                {trade.amountAfter}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>,
    document.body
  )
}

function ChartLegend() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-semibold text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-[#fbbf24]" aria-hidden />
        برداشت
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-[#38bdf8]" aria-hidden />
        واریز
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-[#ef4444]" aria-hidden />
        فروش
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-[#22c55e]" aria-hidden />
        خرید
      </span>
    </div>
  )
}

/** Small visible point markers for buy/sell/deposit/withdraw */
function DotMarker({
  kind,
  left,
  top,
  onEnter,
  onLeave,
}: {
  kind: MarkerKind
  left: number
  top: number
  onEnter: () => void
  onLeave: () => void
}) {
  const color = MARKER_COLOR[kind]

  return (
    <button
      type="button"
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0"
      style={{ left, top }}
      aria-label={kind}
      onMouseEnter={onEnter}
      onFocus={onEnter}
      onMouseLeave={onLeave}
      onBlur={onLeave}
    >
      <span className="relative flex size-3 items-center justify-center">
        <span
          className="size-2 rounded-full ring-1 ring-background"
          style={{ backgroundColor: color }}
        />
      </span>
    </button>
  )
}

type DollarPerformanceChartProps = {
  range: PerformanceRange
  onRangeChange: (range: PerformanceRange) => void
  /** Real TWR points from the API; falls back to mock when null/empty. */
  points?: readonly ChartPoint[] | null
  /** Real trade markers aligned to `points` indices. */
  markers?: readonly ChartMarker[] | null
  /** True when the series is placeholder mock data. */
  isFake?: boolean
  isLoading?: boolean
}

export function DollarPerformanceChart({
  range,
  onRangeChange,
  points: apiPoints,
  markers: apiMarkers,
  isFake = true,
  isLoading = false,
}: DollarPerformanceChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<ChartJS<"line"> | null>(null)
  const [markerPositions, setMarkerPositions] = useState<MarkerPos[]>([])
  const [tooltip, setTooltip] = useState<ExternalTooltipState>({
    opacity: 0,
    left: 0,
    top: 0,
    datetime: "",
    trades: [],
  })

  const usingApi = !!apiPoints && apiPoints.length >= 2
  const points = useMemo(
    () => (usingApi ? apiPoints : slicePoints(range)),
    [usingApi, apiPoints, range]
  )
  const sourceMarkers = usingApi
    ? (apiMarkers ?? [])
    : CHART_MARKERS
  const offset = usingApi ? 0 : PERFORMANCE_POINTS.length - points.length

  const visibleMarkers = useMemo(() => {
    return sourceMarkers.filter(
      (marker) => marker.index >= offset && marker.index < offset + points.length
    )
  }, [offset, points.length, sourceMarkers])

  const syncMarkers = useCallback(() => {
    const chart = chartRef.current
    if (!chart) return

    const meta = chart.getDatasetMeta(0)
    if (!meta?.data?.length) return

    const counts = new Map<number, number>()
    const next: MarkerPos[] = []

    for (const marker of visibleMarkers) {
      const localIndex = marker.index - offset
      const point = meta.data[localIndex]
      if (!point || typeof point.x !== "number" || typeof point.y !== "number") {
        continue
      }

      const slot = counts.get(localIndex) ?? 0
      counts.set(localIndex, slot + 1)
      const nudge = slot === 0 ? 0 : slot % 2 === 1 ? 8 : -8

      next.push({
        key: `${marker.index}-${marker.kind}-${slot}`,
        marker,
        left: point.x + nudge,
        top: point.y,
      })
    }

    setMarkerPositions(next)
  }, [offset, visibleMarkers])

  useEffect(() => {
    const frame = requestAnimationFrame(syncMarkers)
    return () => cancelAnimationFrame(frame)
  }, [syncMarkers, points, range])

  const yBounds = useMemo(() => {
    if (usingApi) {
      const values = points.map((p) => p.value)
      const min = Math.min(...values)
      const max = Math.max(...values)
      const pad = Math.max(2, (max - min) * 0.15 || 5)
      return { min: min - pad, max: max + pad }
    }
    return { min: -20, max: 80 }
  }, [points, usingApi])

  const data: ChartData<"line"> = useMemo(
    () => ({
      labels: points.map((point) => point.label),
      datasets: [
        {
          label: "return",
          data: points.map((point) => point.value),
          borderColor: "#fbbf24",
          backgroundColor: (ctx: ScriptableContext<"line">) => {
            const chart = ctx.chart
            const { ctx: c, chartArea } = chart
            if (!chartArea) return "#fbbf2428"
            const gradient = c.createLinearGradient(
              0,
              chartArea.top,
              0,
              chartArea.bottom
            )
            gradient.addColorStop(0, "#fbbf2466")
            gradient.addColorStop(0.55, "#fbbf2428")
            gradient.addColorStop(1, "#fbbf2408")
            return gradient
          },
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 0,
          pointHitRadius: 0,
          tension: 0,
          fill: "origin",
        },
      ],
    }),
    [points]
  )

  const options: ChartOptions<"line"> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "nearest", intersect: false },
      animation: {
        duration: 400,
        onComplete: syncMarkers,
      },
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: "#94a3b8",
            font: { size: 10, family: "ui-sans-serif, system-ui", weight: 600 },
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 7,
            callback(_, index) {
              const label = points[index]?.label
              return label || undefined
            },
          },
          border: { display: false },
        },
        y: {
          position: "left",
          min: yBounds.min,
          max: yBounds.max,
          grid: { color: "rgba(128,128,128,0.1)" },
          ticks: {
            color: "#94a3b8",
            font: { size: 10, family: "ui-sans-serif, system-ui", weight: 600 },
            callback: (value) =>
              typeof value === "number" ? `${value}%` : value,
          },
          border: { display: false },
        },
      },
      onResize: () => {
        requestAnimationFrame(syncMarkers)
      },
    }),
    [points, syncMarkers, yBounds]
  )

  return (
    <Card className="flex w-full min-w-0 flex-col gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="shrink-0 gap-2 border-b border-border px-3 py-2.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap gap-0.5 rounded-lg border border-border bg-muted/20 p-0.5">
              {RANGE_OPTIONS.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={range === item.id ? "default" : "ghost"}
                  className={cn(
                    "h-7 px-2.5 text-[11px] font-semibold",
                    range !== item.id && "text-muted-foreground"
                  )}
                  onClick={() => onRangeChange(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
            {isFake ? <FakeDataBadge /> : null}
          </div>
          <ChartLegend />
        </div>
      </CardHeader>
      <CardContent className="relative px-2.5 py-2.5">
        <div
          ref={wrapRef}
          className="relative h-[240px] sm:h-[260px] xl:h-[280px]"
        >
          {isLoading ? (
            <div className="h-full animate-pulse rounded-xl bg-muted" />
          ) : (
            <>
              <Chart
                ref={(instance) => {
                  chartRef.current = instance ?? null
                }}
                type="line"
                data={data}
                options={options}
              />

              {markerPositions.map((item) => (
                <DotMarker
                  key={item.key}
                  kind={item.marker.kind}
                  left={item.left}
                  top={item.top}
                  onEnter={() => {
                    const wrap = wrapRef.current?.getBoundingClientRect()
                    setTooltip({
                      opacity: 1,
                      left: (wrap?.left ?? 0) + item.left,
                      top: (wrap?.top ?? 0) + item.top,
                      datetime: item.marker.datetime,
                      trades: item.marker.trades,
                    })
                  }}
                  onLeave={() =>
                    setTooltip((prev) =>
                      prev.opacity === 0 ? prev : { ...prev, opacity: 0 }
                    )
                  }
                />
              ))}

              <ExternalTradeTooltip state={tooltip} />
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
