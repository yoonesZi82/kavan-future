"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  DownloadIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { cn } from "@workspace/ui/lib/utils"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { formatToman, formatUsd } from "@/lib/format"
import { useSupportedAssets } from "@/features/my-portfolio/market-inputs/hooks"
import type { Phase1Holding } from "../phase1/types"
import {
  filterHoldingRows,
  getAssetVisual,
  holdingsToCsv,
  toHoldingRows,
  type HoldingsFilter,
} from "../view-model"
import { HoldingsTable } from "./holdings-table"

const FILTER_CYCLE: readonly HoldingsFilter[] = ["all", "winners", "losers"]
const FILTER_LABEL: Record<HoldingsFilter, string> = {
  all: "همه",
  winners: "سودده",
  losers: "زیان‌ده",
}

export type HoldingsQueryState = {
  isLoading: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  onRetry: () => void
}

type HoldingsCardProps = {
  holdings: readonly Phase1Holding[]
  query: HoldingsQueryState
  /** Opens the real "add transaction" modal (optionally with a preset asset). */
  onAdd: (asset?: string) => void
  onSell: (asset: string) => void
  /** Opens the list of this asset's real transactions to edit. */
  onEdit: (asset: string) => void
}

function downloadCsv(csv: string) {
  // BOM so Excel opens the UTF-8 Persian labels correctly.
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = "portfolio-holdings.csv"
  link.click()
  URL.revokeObjectURL(url)
}

export function HoldingsCard({
  holdings,
  query: queryState,
  onAdd,
  onSell,
  onEdit,
}: HoldingsCardProps) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<HoldingsFilter>("all")
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const catalog = useSupportedAssets()

  const rows = useMemo(() => toHoldingRows(holdings), [holdings])
  const visibleRows = useMemo(
    () => filterHoldingRows(rows, query, filter),
    [rows, query, filter]
  )
  const heldSymbols = useMemo(
    () => new Set(holdings.map((h) => h.asset)),
    [holdings]
  )

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return catalog.filter(
      (asset) =>
        asset.symbol.toLowerCase().includes(q) || asset.label.includes(query.trim())
    )
  }, [catalog, query])

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!searchRef.current?.contains(event.target as Node)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [])

  function cycleFilter() {
    const next =
      FILTER_CYCLE[(FILTER_CYCLE.indexOf(filter) + 1) % FILTER_CYCLE.length]
    setFilter(next ?? "all")
  }

  const emptyMessage =
    rows.length === 0
      ? "هنوز دارایی‌ای ندارید. اولین معامله را ثبت کنید."
      : "دارایی‌ای یافت نشد"

  return (
    <Card className="flex h-full min-h-0 min-w-0 flex-col gap-0 overflow-visible py-0 ring-inset">
      <CardHeader className="relative z-20 shrink-0 gap-3 overflow-visible border-b border-border px-4 py-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-sm font-semibold">
            دارایی‌های سبد اصلی
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2 overflow-visible">
            <div ref={searchRef} className="relative z-30 w-full sm:w-64">
              <InputGroup className="h-9 w-full">
                <InputGroupAddon align="inline-start" className="ps-3 pe-2.5">
                  <SearchIcon className="size-3.5" aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  value={query}
                  onChange={(event) => {
                    const next = event.target.value
                    setQuery(next)
                    setSearchOpen(next.trim().length > 0)
                  }}
                  onFocus={() => {
                    if (query.trim().length > 0) setSearchOpen(true)
                  }}
                  placeholder="جستجوی دارایی..."
                  className="text-sm"
                  autoComplete="off"
                />
              </InputGroup>

              {searchOpen && query.trim().length > 0 ? (
                <div
                  role="listbox"
                  className="absolute inset-x-0 top-[calc(100%+0.35rem)] z-50 max-h-72 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-md ring-1 ring-foreground/10"
                >
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                      دارایی‌ای در بازار پیدا نشد
                    </p>
                  ) : (
                    searchResults.map((asset) => {
                      const visual = getAssetVisual(asset.symbol)
                      const held = heldSymbols.has(asset.symbol)
                      return (
                        <div
                          key={asset.symbol}
                          role="option"
                          aria-selected={held}
                          className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-muted/60"
                        >
                          <span
                            className="flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-background"
                            style={{ backgroundColor: visual.accent }}
                            aria-hidden
                          >
                            {visual.glyph}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">
                              {asset.label}
                            </span>
                            <span
                              className="block text-[11px] text-muted-foreground"
                              dir="ltr"
                            >
                              {asset.symbol}
                            </span>
                          </span>
                          <span className="shrink-0 text-xs font-semibold tabular-nums">
                            {asset.price === null
                              ? "—"
                              : asset.currency === "USD"
                                ? formatUsd(asset.price)
                                : formatToman(asset.price)}
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            variant={held ? "outline" : "default"}
                            className="h-7 shrink-0 gap-1 px-2 text-xs"
                            onClick={() => {
                              setSearchOpen(false)
                              onAdd(asset.symbol)
                            }}
                          >
                            <PlusIcon className="size-3.5" aria-hidden />
                            {held ? "خرید بیشتر" : "افزودن"}
                          </Button>
                        </div>
                      )
                    })
                  )}
                </div>
              ) : null}
            </div>

            <Button
              type="button"
              variant={filter === "all" ? "outline" : "secondary"}
              size="sm"
              className={cn("h-8 gap-1.5 px-2.5 text-xs")}
              onClick={cycleFilter}
              title="فیلتر: همه / سودده / زیان‌ده"
            >
              <FilterIcon className="size-3.5" aria-hidden />
              {filter === "all" ? (
                <span className="sr-only">فیلتر</span>
              ) : (
                FILTER_LABEL[filter]
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={rows.length === 0}
              onClick={() => downloadCsv(holdingsToCsv(visibleRows))}
            >
              <DownloadIcon className="size-3.5" aria-hidden />
              <span className="sr-only">دانلود CSV</span>
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-8 gap-1.5"
              onClick={() => onAdd()}
            >
              <PlusIcon className="size-3.5" aria-hidden />
              افزودن معامله
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 overflow-y-auto p-0 [&_[data-slot=table-container]]:[-ms-overflow-style:none] [&_[data-slot=table-container]]:[scrollbar-width:none] [&_[data-slot=table-container]::-webkit-scrollbar]:hidden">
        {queryState.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : queryState.isError ? (
          <div className="p-4">
            <QueryErrorState
              error={queryState.error}
              titleOverride="دارایی‌ها بارگذاری نشد"
              isRetrying={queryState.isFetching}
              onRetry={queryState.onRetry}
            />
          </div>
        ) : (
          <HoldingsTable
            rows={visibleRows}
            emptyMessage={emptyMessage}
            onEdit={onEdit}
            onSell={onSell}
          />
        )}
      </CardContent>
    </Card>
  )
}
