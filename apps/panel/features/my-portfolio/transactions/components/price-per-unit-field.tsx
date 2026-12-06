"use client"

import { useId, useMemo } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { formatToman } from "@/lib/format"
import type { AssetCurrencyInput } from "../validation"
import { validatePrice } from "../validation"

function formatInputDisplay(n: number | undefined): string {
  if (n === undefined || Number.isNaN(n)) return ""
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(n)
}

function parseInputDisplay(raw: string): number | undefined {
  const cleaned = raw.replace(/,/g, "").trim()
  if (!cleaned) return undefined
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : undefined
}

export type PricePerUnitFieldProps = {
  value: number | undefined
  onChange: (value: number | undefined) => void
  currency: AssetCurrencyInput
  onCurrencyOverride?: (currency: AssetCurrencyInput) => void
  marketPriceToman: number | null
  marketPriceUsd: number | null
  usdRate: number | null
  disabled?: boolean
  className?: string
}

export function PricePerUnitField({
  value,
  onChange,
  currency,
  onCurrencyOverride,
  marketPriceToman,
  marketPriceUsd,
  usdRate,
  disabled,
  className,
}: PricePerUnitFieldProps) {
  const errorId = useId()
  const result = useMemo(
    () =>
      value == null
        ? ({ ok: true } as const)
        : validatePrice({
            currency,
            enteredPrice: value,
            marketPriceToman,
            marketPriceUsd,
            usdRate,
          }),
    [currency, value, marketPriceToman, marketPriceUsd, usdRate]
  )

  const invalid = result.ok === false
  const label =
    currency === "USD" ? "قیمت هر واحد (دلار)" : "قیمت هر واحد (تومان)"

  return (
    <div className={cn("flex flex-col gap-1.5 text-sm", className)}>
      <label className="font-medium" htmlFor={errorId + "-input"}>
        {label}
      </label>
      <Input
        id={errorId + "-input"}
        inputMode="decimal"
        disabled={disabled}
        value={formatInputDisplay(value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        className={cn(invalid && "border-loss focus-visible:ring-loss/30")}
        onValueChange={(raw) => onChange(parseInputDisplay(raw))}
      />
      {currency === "USD" && usdRate != null ? (
        <p className="text-[11px] text-muted-foreground">
          نرخ دلار امروز: {formatToman(usdRate)} تومان
        </p>
      ) : null}
      {invalid ? (
        <div id={errorId} role="alert" className="space-y-2">
          <p className="text-xs text-loss">{result.message}</p>
          {result.canSwitchToToman && onCurrencyOverride ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onCurrencyOverride("TOMAN")}
            >
              ثبت به تومان
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
