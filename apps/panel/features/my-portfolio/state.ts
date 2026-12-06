"use client"

import { useCallback, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

export type PortfolioPeriod =
  | "1D"
  | "1W"
  | "1M"
  | "3M"
  | "6M"
  | "1Y"
  | "YTD"
  | "ALL"
  | "CUSTOM"

export type PortfolioCurrency = "USD" | "IRR"

export type MyPortfolioUrlState = {
  period: PortfolioPeriod
  currency: PortfolioCurrency
  startDate?: string
  endDate?: string
  transactionId?: string
  /** Phase3 benchmark; default USDT. Hidden symbol — never rendered as id text. */
  comparisonAsset: string
}

export const PERIOD_TABS: { value: PortfolioPeriod; label: string }[] = [
  { value: "1D", label: "۱ر" },
  { value: "1W", label: "۱ه" },
  { value: "1M", label: "۱م" },
  { value: "3M", label: "۳م" },
  { value: "6M", label: "۶م" },
  { value: "1Y", label: "۱س" },
  { value: "YTD", label: "امسال" },
  { value: "ALL", label: "همه" },
  { value: "CUSTOM", label: "سفارشی" },
]

const PERIODS = new Set(PERIOD_TABS.map((t) => t.value))
const DEFAULT_COMPARISON = "USDT"

function parsePeriod(raw: string | null): PortfolioPeriod {
  if (raw && PERIODS.has(raw as PortfolioPeriod)) return raw as PortfolioPeriod
  return "1M"
}

function parseCurrency(raw: string | null): PortfolioCurrency {
  return raw === "IRR" ? "IRR" : "USD"
}

function parseComparisonAsset(raw: string | null): string {
  if (!raw || !raw.trim()) return DEFAULT_COMPARISON
  return raw.trim()
}

export function useMyPortfolioUrlState() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const state = useMemo<MyPortfolioUrlState>(() => {
    const period = parsePeriod(searchParams.get("period"))
    const currency = parseCurrency(searchParams.get("currency"))
    const startDate = searchParams.get("start_date") || undefined
    const endDate = searchParams.get("end_date") || undefined
    const transactionId = searchParams.get("transaction_id") || undefined
    const comparisonAsset = parseComparisonAsset(
      searchParams.get("comparison_asset")
    )
    return {
      period,
      currency,
      startDate,
      endDate,
      transactionId,
      comparisonAsset,
    }
  }, [searchParams])

  const patch = useCallback(
    (partial: Partial<MyPortfolioUrlState>) => {
      const next = new URLSearchParams(searchParams.toString())
      const merged = { ...state, ...partial }

      next.set("period", merged.period)
      next.set("currency", merged.currency)
      next.set("comparison_asset", merged.comparisonAsset)

      if (merged.period === "CUSTOM" && merged.startDate) {
        next.set("start_date", merged.startDate)
      } else {
        next.delete("start_date")
      }
      if (merged.period === "CUSTOM" && merged.endDate) {
        next.set("end_date", merged.endDate)
      } else {
        next.delete("end_date")
      }

      if (merged.transactionId) {
        next.set("transaction_id", String(merged.transactionId))
      } else {
        next.delete("transaction_id")
      }

      const qs = next.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams, state]
  )

  return { state, patch }
}
