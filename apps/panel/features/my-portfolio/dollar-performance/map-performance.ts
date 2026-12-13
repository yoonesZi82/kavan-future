import { getAssetLabel } from "@/lib/asset-labels"
import { formatJalaliDate, formatPercent, formatUsd } from "@/lib/format"
import {
  directionLabel,
  powerLabel,
  structureLabel,
} from "@/features/my-portfolio/phase3/labels"
import type { Phase1Data } from "@/features/my-portfolio/phase1/types"
import type {
  TwrChart,
  TwrMarker,
  Phase2Statistics,
} from "@/features/my-portfolio/phase2/types"
import type {
  AvailableAsset,
  Phase3Comparison,
  Phase3Signals,
  TwrAnalysis,
} from "@/features/my-portfolio/phase3/types"
import type {
  ChartMarker,
  ChartPoint,
  ChartTradeRow,
  CompareAsset,
  GrowthTone,
  KeyLevel,
  MarkerKind,
  PortfolioStatusContent,
  SummaryCheck,
} from "./types"

function finite(n: unknown): number | null {
  return typeof n === "number" && Number.isFinite(n) ? n : null
}

function markerKind(raw: string | undefined): MarkerKind {
  const key = (raw || "").toLowerCase()
  if (key === "buy" || key === "sell" || key === "deposit" || key === "withdraw") {
    return key
  }
  return "buy"
}

/** Percent display with Persian digits for the UI panels. */
function faPercent(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—"
  return formatPercent(n).replace("%", "٪")
}

function faUsd(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—"
  return formatUsd(n).replace("$", "").trim()
}

function tradeRow(marker: TwrMarker): ChartTradeRow {
  const type = markerKind(marker.type)
  const tradeType = type === "sell" || type === "withdraw" ? "sell" : "buy"
  const share =
    finite(marker.trade_weight_percent) ??
    finite(marker.asset_weight_after_trade) ??
    0
  const amount =
    marker.asset != null
      ? getAssetLabel(String(marker.asset))
      : "—"
  return {
    asset: marker.asset ? getAssetLabel(String(marker.asset)) : "—",
    type: tradeType,
    sharePercent: share,
    amountAfter: amount,
  }
}

/** TWR series → gold line points. Labels are Jalali; empty for sparse ticks. */
export function chartPointsFromTwr(
  chart: TwrChart | undefined
): ChartPoint[] | null {
  const series = chart?.series
  if (!series || series.length < 2) return null
  const step = Math.max(1, Math.floor(series.length / 7))
  return series.map((p, i) => ({
    label: i % step === 0 || i === series.length - 1 ? formatJalaliDate(p.date) : "",
    value: p.twr_percent,
    volume: 0,
  }))
}

/** Fallback from phase-1 live `twr.twr_series` (cumulative × 100). */
export function chartPointsFromPhase1Twr(
  data: Phase1Data
): ChartPoint[] | null {
  const series = data.twr?.twr_series
  if (!series || series.length < 2) return null
  const step = Math.max(1, Math.floor(series.length / 7))
  return series.map((p, i) => {
    const cumulative = finite(p.twr_cumulative)
    return {
      label:
        i % step === 0 || i === series.length - 1
          ? formatJalaliDate(p.date)
          : "",
      value: cumulative === null ? 0 : cumulative * 100,
      volume: 0,
    }
  })
}

/** Group phase-2 markers by date into chart markers with trade rows. */
export function chartMarkersFromTwr(
  chart: TwrChart | undefined,
  points: readonly ChartPoint[] | null
): ChartMarker[] {
  if (!chart?.markers?.length || !points?.length || !chart.series?.length) {
    return []
  }
  const dateToIndex = new Map(
    chart.series.map((p, i) => [p.date, i] as const)
  )
  const byDate = new Map<string, TwrMarker[]>()
  for (const marker of chart.markers) {
    if (!marker.date) continue
    const list = byDate.get(marker.date) ?? []
    list.push(marker)
    byDate.set(marker.date, list)
  }

  const out: ChartMarker[] = []
  for (const [date, group] of byDate) {
    const index = dateToIndex.get(date)
    if (index === undefined) continue
    const kinds = new Set(group.map((m) => markerKind(m.type)))
    // One marker per distinct kind on the same day (matches the mock UX).
    for (const kind of kinds) {
      const ofKind = group.filter((m) => markerKind(m.type) === kind)
      out.push({
        index,
        kind,
        datetime: formatJalaliDate(date),
        trades: ofKind.map(tradeRow),
      })
    }
  }
  return out
}

export function statusFromAnalysis(
  analysis: TwrAnalysis | undefined
): PortfolioStatusContent | null {
  if (!analysis || analysis.insufficient_data) return null
  const direction = analysis.direction_3
  const tone: GrowthTone =
    direction === "Up" ? "gain" : direction === "Down" ? "neutral" : "info"
  const checks: SummaryCheck[] = [
    {
      id: "direction",
      label: "جهت",
      value: directionLabel(analysis.direction_3),
    },
    { id: "power", label: "شدت", value: powerLabel(analysis.power_3) },
    {
      id: "structure",
      label: "ساختار",
      value: structureLabel(analysis.structure_3),
    },
  ]
  if (analysis.return_3_percent != null) {
    checks.push({
      id: "return3",
      label: "بازدهی ۳روزه",
      value: faPercent(analysis.return_3_percent),
    })
  }
  return {
    direction: {
      label:
        direction === "Up"
          ? "وضعیت مطلوب"
          : direction === "Down"
            ? "وضعیت نزولی"
            : "وضعیت خنثی",
      value:
        direction === "Up"
          ? "رشد شتاب‌گیر سبد"
          : direction === "Down"
            ? "افت عملکرد سبد"
            : "عملکرد متعادل سبد",
      tone,
    },
    recommendation:
      typeof analysis.structure_message === "string" &&
      analysis.structure_message.trim()
        ? analysis.structure_message
        : `جهت ${directionLabel(analysis.direction_3)}، شدت ${powerLabel(analysis.power_3)}، ساختار ${structureLabel(analysis.structure_3)}.`,
    checks,
  }
}

export function keyLevelsFromAnalysis(
  analysis: TwrAnalysis | undefined,
  currentUsd: number | null
): { currentUsdLabel: string; levels: KeyLevel[] } | null {
  const levels = analysis?.current_levels
  if (!levels) return null
  const rows: { id: string; label: string; raw: number | null | undefined; kind: "support" | "resistance" }[] =
    [
      {
        id: "static-support",
        label: "حمایت استاتیک",
        raw: levels.static_support,
        kind: "support",
      },
      {
        id: "dynamic-support",
        label: "حمایت داینامیک",
        raw: levels.dynamic_support_value,
        kind: "support",
      },
      {
        id: "static-resistance",
        label: "مقاومت استاتیک",
        raw: levels.static_resistance,
        kind: "resistance",
      },
      {
        id: "dynamic-resistance",
        label: "مقاومت داینامیک",
        raw: levels.dynamic_resistance_value,
        kind: "resistance",
      },
    ]
  const mapped: KeyLevel[] = []
  for (const row of rows) {
    const value = finite(row.raw)
    if (value === null) continue
    const distance =
      currentUsd != null && currentUsd !== 0
        ? ((value - currentUsd) / currentUsd) * 100
        : null
    mapped.push({
      id: row.id,
      label: row.label,
      dollar: faUsd(value),
      distance: distance === null ? "—" : faPercent(distance),
      kind: row.kind,
    })
  }
  if (mapped.length === 0) return null
  return {
    currentUsdLabel: faUsd(currentUsd),
    levels: mapped,
  }
}

export function crisisMessageFromSignals(
  signals: Phase3Signals | undefined
): string | null {
  if (!signals) return null
  if (signals.crisis?.is_active && signals.crisis.message) {
    return String(signals.crisis.message)
  }
  if (signals.breakout?.is_active && signals.breakout.message) {
    return String(signals.breakout.message)
  }
  if (signals.crisis?.is_active) return "هشدار بحران فعال است"
  if (signals.breakout?.is_active) return "هشدار شکست فعال است"
  return null
}

export function drawdownFromSources(
  signals: Phase3Signals | undefined,
  statistics: Phase2Statistics | undefined
): string | null {
  const fromRisk = finite(signals?.risk?.drawdown_percent)
  const fromStats = finite(statistics?.max_drawdown_percent)
  const raw = fromRisk ?? fromStats
  if (raw === null) return null
  return faPercent(-Math.abs(raw))
}

export function compareAssetsFromPhase3(
  available: AvailableAsset[] | undefined,
  comparison: Phase3Comparison | undefined
): CompareAsset[] | null {
  if (!available?.length && !comparison) return null
  const list = available?.length
    ? available
    : comparison?.asset
      ? [{ symbol: comparison.asset, name: comparison.asset_name ?? comparison.asset }]
      : []
  if (list.length === 0) return null

  const summary = comparison?.summary
  return list.map((asset) => {
    const isSelected =
      comparison?.asset != null && asset.symbol === comparison.asset
    const diff = isSelected ? finite(summary?.difference_percent) : null
    const beats =
      isSelected && summary?.better != null
        ? summary.better === "asset"
        : diff != null
          ? diff > 0
          : false
    const relativeText =
      isSelected && summary?.message
        ? String(summary.message)
        : isSelected && diff != null
          ? beats
            ? `${faPercent(Math.abs(diff))} بهتر از سبد شما عمل کرده است.`
            : `${faPercent(Math.abs(diff))} ضعیف‌تر از سبد شما بوده است.`
          : "برای این دارایی مقایسه در این بازه در دسترس نیست."
    return {
      id: asset.symbol,
      label: asset.name || getAssetLabel(asset.symbol),
      relativeText,
      beatsPortfolio: beats,
    }
  })
}

export type PeriodReturnItem = {
  id: string
  label: string
  value: string
}

/** Period returns from phase-1 `twr` summary fields when present. */
export function periodReturnsFromPhase1(
  data: Phase1Data
): PeriodReturnItem[] | null {
  const twr = data.twr
  if (!twr || typeof twr !== "object") return null
  const monthly = finite(twr.return_monthly)
  const yearly = finite(twr.return_yearly)
  const daily = finite(twr.return_daily)
  const allTime = finite(twr.return_all_time)
  // Need at least one real number; otherwise keep mock.
  if (
    monthly === null &&
    yearly === null &&
    daily === null &&
    allTime === null
  ) {
    return null
  }
  return [
    { id: "1D", label: "بازدهی روزانه", value: faPercent(daily) },
    { id: "1M", label: "بازدهی ۱ماهه", value: faPercent(monthly) },
    { id: "1Y", label: "بازدهی ۱ساله", value: faPercent(yearly) },
    { id: "ALL", label: "بازدهی کل", value: faPercent(allTime) },
  ]
}

export function summaryTextFromAnalysis(
  analysis: TwrAnalysis | undefined
): string | null {
  if (!analysis || analysis.insufficient_data) return null
  if (
    typeof analysis.structure_message === "string" &&
    analysis.structure_message.trim()
  ) {
    return analysis.structure_message
  }
  return `جهت ${directionLabel(analysis.direction_3)} با شدت ${powerLabel(analysis.power_3)} و ساختار ${structureLabel(analysis.structure_3)}.`
}

export function riskLabelsFromSignals(
  signals: Phase3Signals | undefined
): { band: string; current: string } | null {
  const risk = signals?.risk
  if (!risk) return null
  const label =
    typeof risk.risk_label === "string" && risk.risk_label.trim()
      ? risk.risk_label
      : null
  const message =
    typeof risk.message === "string" && risk.message.trim()
      ? risk.message
      : null
  if (!label && !message) return null
  return {
    band: message ?? "ریسک سبد",
    current: label ? `ریسک فعلی سبد: ${label}` : "ریسک فعلی سبد",
  }
}
