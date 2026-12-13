import { getAssetLabel } from "@/lib/asset-labels"
import type {
  Phase1AssetCounts,
  Phase1AssetShare,
  Phase1Data,
  Phase1Holding,
  Phase1TwrPoint,
} from "./phase1/types"

/**
 * Pure helpers that turn the real portfolio API payloads (phase 1) into the
 * shapes the "سبد من" cards render. No formatting and no React in here.
 */

const GOLD_18K = new Set(["GERAM18", "XAU_18K", "K18_XAU"])

type AssetVisual = { accent: string; glyph: string; subLabel: string }

const ASSET_VISUALS: Record<string, AssetVisual> = {
  GERAM18: { accent: "#fbbf24", glyph: "Au", subLabel: "طلا" },
  XAU: { accent: "#f59e0b", glyph: "Au", subLabel: "انس طلا" },
  BTC: { accent: "#f59e0b", glyph: "₿", subLabel: "BTC/USDT" },
  ETH: { accent: "#818cf8", glyph: "Ξ", subLabel: "ETH/USDT" },
  USDT: { accent: "#2dd4bf", glyph: "₮", subLabel: "USDT" },
  USD: { accent: "#34d399", glyph: "$", subLabel: "دلار" },
}

const FALLBACK_ACCENTS = ["#60a5fa", "#a78bfa", "#fb7185", "#22d3ee", "#94a3b8"]

function fallbackAccent(symbol: string): string {
  let hash = 0
  for (const ch of symbol) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return FALLBACK_ACCENTS[hash % FALLBACK_ACCENTS.length]!
}

export function getAssetVisual(symbol: string): AssetVisual {
  const key = GOLD_18K.has(symbol) ? "GERAM18" : symbol
  return (
    ASSET_VISUALS[key] ?? {
      accent: fallbackAccent(symbol),
      glyph: symbol.slice(0, 2).toUpperCase(),
      subLabel: symbol,
    }
  )
}

export type HoldingRow = {
  /** Raw API symbol — needed by the sell / add modals. */
  asset: string
  name: string
  subLabel: string
  accent: string
  glyph: string
  holding: Phase1Holding
}

export function toHoldingRows(holdings: readonly Phase1Holding[]): HoldingRow[] {
  return holdings.map((holding) => {
    const visual = getAssetVisual(holding.asset)
    return {
      asset: holding.asset,
      name: getAssetLabel(holding.asset),
      subLabel: visual.subLabel,
      accent: visual.accent,
      glyph: visual.glyph,
      holding,
    }
  })
}

export type HoldingsFilter = "all" | "winners" | "losers"

/** Case-insensitive match on symbol or Persian label + winners/losers filter. */
export function filterHoldingRows(
  rows: readonly HoldingRow[],
  query: string,
  filter: HoldingsFilter
): HoldingRow[] {
  const q = query.trim().toLowerCase()
  return rows.filter((row) => {
    if (
      q &&
      !row.asset.toLowerCase().includes(q) &&
      !row.name.toLowerCase().includes(q)
    ) {
      return false
    }
    const pct = row.holding.unrealized_pnl_percent
    if (filter === "winners") return pct > 0
    if (filter === "losers") return pct < 0
    return true
  })
}

const CSV_HEADER = [
  "asset",
  "name",
  "quantity",
  "average_cost",
  "current_price",
  "market_value_irr",
  "unrealized_pnl_irr",
  "unrealized_pnl_percent",
  "realized_pnl_irr",
]

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Raw API numbers (no rounding / formatting) so the export is lossless. */
export function holdingsToCsv(rows: readonly HoldingRow[]): string {
  const lines = rows.map(({ holding: h, name }) =>
    [
      h.asset,
      name,
      h.total_quantity,
      h.average_cost,
      h.current_price,
      h.market_value_irr,
      h.unrealized_pnl_irr,
      h.unrealized_pnl_percent,
      h.realized_pnl_irr,
    ]
      .map(csvCell)
      .join(",")
  )
  return [CSV_HEADER.join(","), ...lines].join("\n")
}

export type HoldingsStatus = {
  total: number
  winners: number
  losers: number
  best: { name: string; percent: number } | null
  worst: { name: string; percent: number } | null
}

export function holdingsStatus(
  holdings: readonly Phase1Holding[]
): HoldingsStatus {
  let best: Phase1Holding | null = null
  let worst: Phase1Holding | null = null
  let winners = 0
  let losers = 0

  for (const h of holdings) {
    if (h.unrealized_pnl_percent > 0) winners += 1
    if (h.unrealized_pnl_percent < 0) losers += 1
    if (!best || h.unrealized_pnl_percent > best.unrealized_pnl_percent) best = h
    if (!worst || h.unrealized_pnl_percent < worst.unrealized_pnl_percent) {
      worst = h
    }
  }

  return {
    total: holdings.length,
    winners,
    losers,
    best: best
      ? { name: getAssetLabel(best.asset), percent: best.unrealized_pnl_percent }
      : null,
    worst: worst
      ? {
          name: getAssetLabel(worst.asset),
          percent: worst.unrealized_pnl_percent,
        }
      : null,
  }
}

export type Mover = { asset: string; name: string; percent: number }

/** Top losers (only negative) and gainers (only positive), `limit` each. */
export function topMovers(
  holdings: readonly Phase1Holding[],
  limit = 3
): { losers: Mover[]; gainers: Mover[] } {
  const movers: Mover[] = holdings.map((h) => ({
    asset: h.asset,
    name: getAssetLabel(h.asset),
    percent: h.unrealized_pnl_percent,
  }))
  return {
    losers: movers
      .filter((m) => m.percent < 0)
      .sort((a, b) => a.percent - b.percent)
      .slice(0, limit),
    gainers: movers
      .filter((m) => m.percent > 0)
      .sort((a, b) => b.percent - a.percent)
      .slice(0, limit),
  }
}

export type AllocationSlice = {
  id: string
  label: string
  percent: number
  color: string
}

export const CASH_SLICE_COLOR = "#38bdf8"

/** Share of each holding (by market value) plus cash, in percent. */
export function allocationSlices(
  holdings: readonly Phase1Holding[],
  cashIrr: number | undefined
): AllocationSlice[] {
  const cash = typeof cashIrr === "number" && cashIrr > 0 ? cashIrr : 0
  const total =
    holdings.reduce((sum, h) => sum + Math.max(h.market_value_irr, 0), 0) + cash
  if (total <= 0) return []

  const slices: AllocationSlice[] = holdings
    .filter((h) => h.market_value_irr > 0)
    .map((h) => ({
      id: h.asset,
      label: getAssetLabel(h.asset),
      percent: (h.market_value_irr / total) * 100,
      color: getAssetVisual(h.asset).accent,
    }))

  if (cash > 0) {
    slices.push({
      id: "cash",
      label: "نقدینگی",
      percent: (cash / total) * 100,
      color: CASH_SLICE_COLOR,
    })
  }
  return slices.sort((a, b) => b.percent - a.percent)
}

export type PortfolioTotals = {
  realized: number | null
  unrealized: number | null
  /** realized + unrealized (only when both are known). */
  totalPnl: number | null
  totalValue: number | null
  /** unrealized / cost basis of the open positions, in percent. */
  unrealizedPercent: number | null
  /** realized / total portfolio value, in percent. */
  realizedPercent: number | null
  /** (realized + unrealized) / total portfolio value, in percent. */
  totalPnlPercent: number | null
}

function finite(n: unknown): number | null {
  return typeof n === "number" && Number.isFinite(n) ? n : null
}

export function computeTotals(
  data: Phase1Data,
  holdings: readonly Phase1Holding[]
): PortfolioTotals {
  const realized = finite(data.total_realized_pnl_irr)
  const unrealized = finite(data.total_unrealized_pnl_irr)
  const totalValue = finite(data.total_value_irr)

  const costBasis = holdings.reduce(
    (sum, h) => sum + (h.market_value_irr - h.unrealized_pnl_irr),
    0
  )

  // Prefer the backend's own overall P&L; derive only when it is absent.
  const totalPnl =
    finite(data.pnl_amount_irr) ??
    (realized !== null && unrealized !== null ? realized + unrealized : null)

  const pctOfValue = (n: number | null) =>
    n !== null && totalValue !== null && totalValue > 0
      ? (n / totalValue) * 100
      : null

  return {
    realized,
    unrealized,
    totalPnl,
    totalValue,
    unrealizedPercent:
      unrealized !== null && costBasis > 0 ? (unrealized / costBasis) * 100 : null,
    realizedPercent: pctOfValue(realized),
    totalPnlPercent: finite(data.pnl_percent_irr) ?? pctOfValue(totalPnl),
  }
}

/** Slices straight from the API's `asset_shares` (cash shows as "نقدینگی"). */
export function slicesFromShares(
  shares: readonly Phase1AssetShare[] | undefined
): AllocationSlice[] {
  if (!shares || shares.length === 0) return []
  return shares
    .filter((s) => Number.isFinite(s.share_percent) && s.share_percent > 0)
    .map((s) => {
      const isCash = s.asset.endsWith("_CASH")
      return {
        id: isCash ? "cash" : s.asset,
        label: isCash ? "نقدینگی" : getAssetLabel(s.asset),
        percent: s.share_percent,
        color: isCash ? CASH_SLICE_COLOR : getAssetVisual(s.asset).accent,
      }
    })
    .sort((a, b) => b.percent - a.percent)
}

/** Real daily value series from `twr.twr_series` (needs ≥ 2 points). */
export function valueSeriesFromTwr(
  points: readonly Phase1TwrPoint[] | undefined,
  key: "value_irr" | "value_usd"
): number[] | null {
  const values = (points ?? [])
    .map((p) => p[key])
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v))
  return values.length >= 2 ? values : null
}

/** Use the API's own counts when present, otherwise the derived ones. */
export function statusWithCounts(
  derived: HoldingsStatus,
  counts: Phase1AssetCounts | undefined
): HoldingsStatus {
  if (!counts) return derived
  return {
    ...derived,
    total: finite(counts.total_assets_count) ?? derived.total,
    winners: finite(counts.profitable_count) ?? derived.winners,
    losers: finite(counts.losing_count) ?? derived.losers,
  }
}
