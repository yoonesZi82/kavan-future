import { getAssetLabel } from "@/lib/asset-labels"
import type { Phase4AssetDailyChange, Phase4Data } from "./types"

export type DailyChangeUnit = "toman" | "usd"

export type DailyChangeRow = {
  id: string
  label: string
  previous: number | null
  current: number | null
  /** Absolute delta — from API for assets; computed once for portfolio. */
  changeAmount: number | null
  changePercent: number | null
  asOfDate: string | null
  unit: DailyChangeUnit
}

function finite(n: unknown): number | null {
  return typeof n === "number" && Number.isFinite(n) ? n : null
}

function fromAsset(entry: Phase4AssetDailyChange): DailyChangeRow {
  return {
    id: entry.symbol,
    label: getAssetLabel(entry.symbol),
    previous: finite(entry.previous_price),
    current: finite(entry.current_price),
    changeAmount: finite(entry.change_amount),
    changePercent: finite(entry.change_percent),
    asOfDate:
      typeof entry.as_of_date === "string" && entry.as_of_date.trim()
        ? entry.as_of_date
        : null,
    unit: "toman",
  }
}

/**
 * Builds table rows from phase-4:
 * - one row per `assets_daily_changes` entry (Toman prices)
 * - one row for portfolio USD value (change_amount = current − yesterday)
 * Skips `usd_rate` and `geram18_daily_change` (duplicates).
 */
export function buildDailyChangeRows(data: Phase4Data | undefined): DailyChangeRow[] {
  if (!data) return []

  const rows: DailyChangeRow[] = []
  const bag = data.assets_daily_changes
  if (bag && typeof bag === "object") {
    // Stable order: USDT, XAU_18K, then the rest alphabetically.
    const keys = Object.keys(bag).sort((a, b) => {
      const rank = (k: string) =>
        k === "USDT" ? 0 : k === "XAU_18K" || k === "GERAM18" ? 1 : 2
      const d = rank(a) - rank(b)
      return d !== 0 ? d : a.localeCompare(b)
    })
    for (const key of keys) {
      const entry = bag[key]
      if (!entry || typeof entry !== "object") continue
      rows.push(
        fromAsset({
          ...entry,
          symbol: entry.symbol || key,
        })
      )
    }
  }

  const portfolio = data.portfolio
  if (portfolio) {
    const current = finite(portfolio.current_value_usd)
    const yesterday = finite(portfolio.yesterday_value_usd)
    rows.push({
      id: "portfolio",
      label: "ارزش سبد",
      previous: yesterday,
      current,
      changeAmount:
        current !== null && yesterday !== null ? current - yesterday : null,
      changePercent: finite(portfolio.change_percent),
      asOfDate:
        typeof data.as_of_date === "string" && data.as_of_date.trim()
          ? data.as_of_date
          : null,
      unit: "usd",
    })
  }

  return rows
}
