"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { toApiError } from "@/lib/api/errors"
import { queryKeys } from "@/lib/api/query-keys"
import { formatToman, formatUsd } from "@/lib/format"
import {
  useSupportedAssets,
  useUsdIrrRate,
} from "@/features/my-portfolio/market-inputs/hooks"
import { usePortfolioPhase1, unwrapPhase1 } from "@/features/my-portfolio/phase1/hooks"
import { createTransaction } from "../api"
import {
  buildTransactionPayload,
  SEND_CURRENCY_FIELDS,
} from "../build-transaction-payload"
import { updateTransaction } from "../update-transaction"
import type { AssetCurrencyInput } from "../validation"
import { validateCash, validateMinAmount, validatePrice } from "../validation"
import { PricePerUnitField } from "./price-per-unit-field"
import type { PortfolioTransaction } from "../types"

export type TransactionModalMode = "add" | "edit" | "sell"

type TransactionModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: TransactionModalMode
  initialAsset?: string
  initialTransaction?: PortfolioTransaction | null
}

function formatAssetPrice(
  price: number | null,
  currency: AssetCurrencyInput
): string {
  if (price === null) return "—"
  return currency === "USD"
    ? formatUsd(price)
    : `${formatToman(price)} تومان`
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function TransactionModal({
  open,
  onOpenChange,
  mode,
  initialAsset,
  initialTransaction,
}: TransactionModalProps) {
  const assets = useSupportedAssets()
  const usdRate = useUsdIrrRate()
  const phase1 = usePortfolioPhase1()
  const { data: phase1Data } = unwrapPhase1(phase1.data)
  const cashIrr =
    typeof phase1Data.cash_irr === "number" ? phase1Data.cash_irr : null
  const queryClient = useQueryClient()

  const [asset, setAsset] = useState("")
  const [quantity, setQuantity] = useState<number | undefined>()
  const [price, setPrice] = useState<number | undefined>()
  const [currencyOverride, setCurrencyOverride] =
    useState<AssetCurrencyInput | null>(null)
  const [date, setDate] = useState(todayIso())
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const transactionType =
    mode === "sell"
      ? "sell"
      : mode === "edit"
        ? (initialTransaction?.transaction_type as "buy" | "sell") || "buy"
        : "buy"

  useEffect(() => {
    if (!open) return
    setServerError(null)
    setCurrencyOverride(null)
    if (mode === "edit" && initialTransaction) {
      setAsset(initialTransaction.asset ?? "")
      setQuantity(initialTransaction.quantity ?? undefined)
      setPrice(initialTransaction.price_per_unit ?? undefined)
      setDate(initialTransaction.transaction_date?.slice(0, 10) || todayIso())
    } else {
      setAsset(initialAsset || assets[0]?.symbol || "")
      setQuantity(undefined)
      setPrice(undefined)
      setDate(todayIso())
    }
  }, [open, mode, initialAsset, initialTransaction, assets])

  const selected = assets.find((a) => a.symbol === asset)
  const derivedCurrency: AssetCurrencyInput =
    currencyOverride ?? selected?.currency ?? "TOMAN"
  const marketPrice =
    selected?.price ?? null
  const marketPriceToman = derivedCurrency === "TOMAN" ? marketPrice : null
  const marketPriceUsd = derivedCurrency === "USD" || selected?.currency === "USD"
    ? marketPrice
    : null

  const priceResult = useMemo(() => {
    if (price == null) return { ok: true } as const
    return validatePrice({
      currency: derivedCurrency,
      enteredPrice: price,
      marketPriceToman:
        selected?.currency === "TOMAN" ? selected.price : marketPriceToman,
      marketPriceUsd:
        selected?.currency === "USD" ? selected.price : marketPriceUsd,
      usdRate,
    })
  }, [price, derivedCurrency, selected, marketPriceToman, marketPriceUsd, usdRate])

  const cashResult = useMemo(
    () =>
      validateCash({
        transactionType,
        currency: derivedCurrency,
        pricePerUnit: price ?? 0,
        quantity: quantity ?? 0,
        cashIrr,
        usdRate,
      }),
    [transactionType, derivedCurrency, price, quantity, cashIrr, usdRate]
  )

  // Trade total in Toman (USD assets converted with the displayed rate).
  const totalToman = useMemo(() => {
    if (price == null || quantity == null) return null
    const total = price * quantity
    if (derivedCurrency === "USD") {
      return usdRate != null && usdRate > 0 ? total * usdRate : null
    }
    return total
  }, [price, quantity, derivedCurrency, usdRate])
  const minResult = useMemo(() => validateMinAmount(totalToman), [totalToman])

  const canSubmit =
    !!asset &&
    minResult.ok &&
    (quantity ?? 0) > 0 &&
    (price ?? 0) > 0 &&
    // The rate sent with the trade must be the one shown to the user.
    (!SEND_CURRENCY_FIELDS || usdRate != null) &&
    priceResult.ok &&
    cashResult.ok &&
    !submitting

  if (!open) return null

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit || price == null || quantity == null) return
    setSubmitting(true)
    setServerError(null)
    // `asset` is the market-inputs key (never an alias-normalized label symbol);
    // `usdRate` is the current_usd_irr_rate shown in the form — never computed.
    const payload = buildTransactionPayload({
      asset,
      transaction_type: transactionType,
      quantity,
      price_per_unit: price,
      currency_input: derivedCurrency,
      usd_rate_at_transaction_date: usdRate,
      transaction_date: date,
    })
    try {
      if (mode === "edit" && initialTransaction?.id != null) {
        await updateTransaction(initialTransaction.id, payload)
        toast.success("تراکنش به‌روزرسانی شد.")
      } else {
        const res = await createTransaction(payload)
        toast.success(
          typeof res.message === "string" ? res.message : "معامله ثبت شد."
        )
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.portfolio.phase1() }),
        queryClient.invalidateQueries({
          queryKey: [...queryKeys.portfolio.all, "phase2"],
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.portfolio.transactions(),
        }),
      ])
      onOpenChange(false)
    } catch (error) {
      setServerError(toApiError(error).message || "ثبت تراکنش ناموفق بود.")
    } finally {
      setSubmitting(false)
    }
  }

  const title =
    mode === "sell"
      ? "فروش دارایی"
      : mode === "edit"
        ? "ویرایش تراکنش"
        : "ثبت معامله"

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={() => onOpenChange(false)}
    >
      <form
        className="w-full max-w-md space-y-4 rounded-2xl border bg-card p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onSubmit={onSubmit}
      >
        <h2 className="text-lg font-bold">{title}</h2>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">دارایی</span>
          <select
            className="h-9 rounded-md border bg-background px-2"
            value={asset}
            disabled={mode === "sell" && !!initialAsset}
            onChange={(e) => {
              setAsset(e.target.value)
              setCurrencyOverride(null)
            }}
          >
            {assets.map((a) => (
              <option key={a.symbol} value={a.symbol}>
                {a.label} — {formatAssetPrice(a.price, a.currency)}
              </option>
            ))}
          </select>
          {selected ? (
            <span className="text-xs text-muted-foreground">
              قیمت لحظه‌ای بازار:{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {formatAssetPrice(selected.price, selected.currency)}
              </span>
            </span>
          ) : null}
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">مقدار</span>
          <Input
            type="number"
            step="any"
            value={quantity ?? ""}
            onValueChange={(v) =>
              setQuantity(v === "" ? undefined : Number(v))
            }
          />
        </label>

        <PricePerUnitField
          value={price}
          onChange={setPrice}
          currency={derivedCurrency}
          onCurrencyOverride={setCurrencyOverride}
          marketPriceToman={
            selected?.currency === "TOMAN" ? selected.price : null
          }
          marketPriceUsd={
            selected?.currency === "USD" ? selected.price : null
          }
          usdRate={usdRate}
        />

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">تاریخ</span>
          <Input type="date" value={date} onValueChange={setDate} />
        </label>

        {!minResult.ok ? (
          <p className="text-xs text-loss" role="alert">
            {minResult.message}
          </p>
        ) : null}
        {!cashResult.ok ? (
          <p className="text-xs text-loss" role="alert">
            {cashResult.message}
          </p>
        ) : null}
        {serverError ? (
          <p className="text-xs text-loss" role="alert">
            {serverError}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            انصراف
          </Button>
          <Button type="submit" disabled={!canSubmit}>
            {submitting ? "در حال ثبت..." : "ثبت"}
          </Button>
        </div>
      </form>
    </div>
  )
}

export function AddTransactionModal(
  props: Omit<TransactionModalProps, "mode">
) {
  return <TransactionModal {...props} mode="add" />
}

export function EditTransactionModal(
  props: Omit<TransactionModalProps, "mode">
) {
  return <TransactionModal {...props} mode="edit" />
}

export function SellTransactionModal(
  props: Omit<TransactionModalProps, "mode">
) {
  return <TransactionModal {...props} mode="sell" />
}
