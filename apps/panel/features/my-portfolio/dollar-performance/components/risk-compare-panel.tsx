"use client"

import { useEffect, useMemo, useState } from "react"
import { InfoIcon } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"
import { FakeDataBadge } from "@/features/my-portfolio/components/fake-data-badge"
import {
  COMPARE_ASSETS,
  DRAWDOWN_FROM_PEAK,
  RANGE_PERIOD_LABELS,
  RISK_BAND_LABEL,
  RISK_CURRENT_LABEL,
} from "../mock-data"
import type { CompareAsset, PerformanceRange } from "../types"

function isNegativePercent(value: string) {
  return /^[-−–]/.test(value.trim())
}

type RiskComparePanelProps = {
  range: PerformanceRange
  drawdownLabel?: string | null
  compareAssets?: readonly CompareAsset[] | null
  riskBand?: string | null
  riskCurrent?: string | null
  comparisonAsset?: string
  onComparisonAssetChange?: (symbol: string) => void
}

export function RiskComparePanel({
  range,
  drawdownLabel,
  compareAssets,
  riskBand,
  riskCurrent,
  comparisonAsset,
  onComparisonAssetChange,
}: RiskComparePanelProps) {
  const assets = compareAssets?.length ? compareAssets : COMPARE_ASSETS
  const isFakeAssets = !compareAssets?.length
  const isFakeDrawdown = drawdownLabel == null
  const drawdown = drawdownLabel ?? DRAWDOWN_FROM_PEAK
  const band = riskBand ?? RISK_BAND_LABEL
  const current = riskCurrent ?? RISK_CURRENT_LABEL

  const [compareId, setCompareId] = useState(
    comparisonAsset ?? assets[0]?.id ?? "btc"
  )

  useEffect(() => {
    if (comparisonAsset) setCompareId(comparisonAsset)
  }, [comparisonAsset])

  const items = useMemo(
    () => assets.map((asset) => ({ label: asset.label, value: asset.id })),
    [assets]
  )

  const selected = useMemo(
    () => assets.find((asset) => asset.id === compareId) ?? assets[0],
    [assets, compareId]
  )

  const isLoss = isNegativePercent(drawdown)
  const periodLabel = RANGE_PERIOD_LABELS[range]
  const isFake = isFakeAssets || isFakeDrawdown

  return (
    <Card className="gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="border-b border-border px-3 py-2.5">
        <CardTitle className="flex items-center justify-between gap-2 text-sm font-bold">
          ریسک و مقایسه
          {isFake ? <FakeDataBadge /> : null}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 px-0 py-0">
        <div className="relative flex flex-col items-center justify-center overflow-hidden border-e border-border/70 px-3 py-4 text-center sm:px-4">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl",
              isLoss ? "bg-loss/25" : "bg-gain/25"
            )}
          />
          <p className="relative text-[10px] font-semibold tracking-wide text-muted-foreground sm:text-xs">
            {band}
          </p>
          <p className="relative mt-0.5 text-[10px] font-medium text-muted-foreground">
            {current}
          </p>
          <p className="relative mt-2 text-[10px] font-semibold tracking-wide text-muted-foreground sm:text-xs">
            فاصله از اوج ارزش
          </p>
          <p
            className={cn(
              "relative mt-1.5 text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl",
              isLoss ? "text-loss" : "text-gain",
              "[filter:drop-shadow(0_1px_2px_color-mix(in_oklab,currentColor_40%,transparent))_drop-shadow(0_0_14px_color-mix(in_oklab,currentColor_55%,transparent))_drop-shadow(0_0_28px_color-mix(in_oklab,currentColor_28%,transparent))]"
            )}
          >
            {drawdown}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 px-3 py-4 text-center sm:px-4">
          <p className="text-[10px] font-semibold tracking-wide text-muted-foreground sm:text-xs">
            مقایسه با
          </p>
          <Select
            items={items}
            value={compareId}
            onValueChange={(value) => {
              if (value === null) return
              setCompareId(value)
              onComparisonAssetChange?.(value)
            }}
          >
            <SelectTrigger
              className="h-9 w-full min-w-0 bg-background font-semibold data-[size=default]:h-9"
              dir="rtl"
              aria-label="دارایی مرجع برای مقایسه"
            >
              <SelectValue placeholder="انتخاب دارایی" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectGroup>
                {items.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {selected ? (
            <div
              role="status"
              className="relative flex w-full items-start gap-2 overflow-hidden rounded-xl border border-sky-500/40 bg-sky-500/10 px-2.5 py-2.5 text-start shadow-[0_0_24px_color-mix(in_oklab,var(--color-sky-500)_16%,transparent)]"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -start-4 top-1/2 size-14 -translate-y-1/2 rounded-full bg-sky-400/25 blur-2xl"
              />
              <span className="relative mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400">
                <InfoIcon className="size-3.5" aria-hidden />
              </span>
              <p className="relative text-xs font-semibold leading-relaxed text-sky-900 dark:text-sky-100">
                {selected.label} در این بازهٔ {periodLabel}{" "}
                {selected.relativeText}
              </p>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
