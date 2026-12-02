"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { formatToman } from "@/lib/format"
import { useSupportedAssets } from "@/features/my-portfolio/market-inputs/hooks"
import { useCreateTransaction } from "../hooks"
import {
  transactionFormSchema,
  type TransactionFormValues,
} from "../schema"
import type { TransactionType } from "../types"

const TYPES: { value: TransactionType; label: string }[] = [
  { value: "buy", label: "خرید" },
  { value: "sell", label: "فروش" },
  { value: "deposit", label: "واریز" },
  { value: "withdraw", label: "برداشت" },
]

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function CreateTransactionForm() {
  const assets = useSupportedAssets()
  const mutation = useCreateTransaction()

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      transaction_type: "buy",
      asset: "",
      quantity: undefined,
      price_per_unit: undefined,
      total_amount: undefined,
      transaction_date: todayIso(),
      notes: "",
    },
  })

  const type = form.watch("transaction_type")
  const asset = form.watch("asset")
  const quantity = form.watch("quantity")
  const price = form.watch("price_per_unit")

  useEffect(() => {
    if (type !== "buy" && type !== "sell") return
    const match = assets.find((a) => a.symbol === asset)
    if (match?.price != null) {
      form.setValue("price_per_unit", match.price)
    }
  }, [asset, assets, form, type])

  useEffect(() => {
    if ((type === "buy" || type === "sell") && !asset && assets[0]) {
      form.setValue("asset", assets[0].symbol)
    }
  }, [assets, asset, form, type])

  async function onSubmit(values: TransactionFormValues) {
    if (values.transaction_type === "deposit" || values.transaction_type === "withdraw") {
      await mutation.mutateAsync({
        transaction_type: values.transaction_type,
        total_amount: values.total_amount!,
        transaction_date: values.transaction_date || todayIso(),
        notes: values.notes || undefined,
      })
    } else {
      await mutation.mutateAsync({
        transaction_type: values.transaction_type,
        asset: values.asset!,
        quantity: values.quantity!,
        price_per_unit: values.price_per_unit!,
        transaction_date: values.transaction_date || todayIso(),
        notes: values.notes || undefined,
      })
    }
    form.reset({
      transaction_type: values.transaction_type,
      asset: values.asset ?? "",
      quantity: undefined,
      price_per_unit: undefined,
      total_amount: undefined,
      transaction_date: todayIso(),
      notes: "",
    })
  }

  const previewTotal =
    type === "buy" || type === "sell"
      ? Number(quantity || 0) * Number(price || 0)
      : null

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4 rounded-xl border p-4"
      noValidate
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="نوع تراکنش">
        {TYPES.map((item) => (
          <button
            key={item.value}
            type="button"
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm",
              type === item.value
                ? "border-primary bg-primary/10 font-semibold"
                : "bg-background"
            )}
            onClick={() =>
              form.setValue("transaction_type", item.value, {
                shouldValidate: true,
              })
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {type === "deposit" || type === "withdraw" ? (
        <label className="flex flex-col gap-1 text-sm">
          <span>مبلغ (تومان)</span>
          <Controller
            control={form.control}
            name="total_amount"
            render={({ field }) => (
              <Input
                type="number"
                value={field.value ?? ""}
                onChange={(e) =>
                  field.onChange(
                    e.target.value === "" ? undefined : Number(e.target.value)
                  )
                }
              />
            )}
          />
        </label>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm">
            <span>دارایی</span>
            <select
              className="h-9 rounded-md border bg-background px-2"
              {...form.register("asset")}
            >
              {assets.map((a) => (
                <option key={a.symbol} value={a.symbol}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span>مقدار</span>
            <Controller
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <Input
                  type="number"
                  step="any"
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value)
                    )
                  }
                />
              )}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span>قیمت واحد</span>
            <Controller
              control={form.control}
              name="price_per_unit"
              render={({ field }) => (
                <Input
                  type="number"
                  step="any"
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value)
                    )
                  }
                />
              )}
            />
          </label>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span>تاریخ</span>
          <Input type="date" {...form.register("transaction_date")} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span>یادداشت</span>
          <Input {...form.register("notes")} />
        </label>
      </div>

      {previewTotal !== null ? (
        <p className="text-sm text-muted-foreground">
          مبلغ تقریبی: {formatToman(previewTotal)} تومان
        </p>
      ) : null}

      {Object.keys(form.formState.errors).length > 0 ? (
        <p className="text-sm text-loss" role="alert">
          لطفاً فیلدهای الزامی را درست پر کنید.
        </p>
      ) : null}

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "در حال ثبت..." : "ثبت تراکنش"}
      </Button>
    </form>
  )
}
