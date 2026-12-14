"use client"

import { useEffect, useState, type ReactNode } from "react"
import {
  ArrowDownToLineIcon,
  ArrowUpFromLineIcon,
  CrosshairIcon,
  Loader2,
  TriangleAlertIcon,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { JalaliDatePicker } from "@workspace/ui/components/jalali-date-picker"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import {
  formatJalaliDate,
  parseJalaliDate,
  toAsciiDigits,
} from "@workspace/ui/lib/jalali-date"
import { cn } from "@workspace/ui/lib/utils"
import { buildTransactionPayload } from "@/features/my-portfolio/transactions/build-transaction-payload"
import { useCreateTransaction } from "@/features/my-portfolio/transactions/hooks"
import { validateMinAmount } from "@/features/my-portfolio/transactions/validation"

type CashKind = "deposit" | "withdraw"

type CashTransactionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹"

function formatAmount(raw: string): string {
  const digits = toAsciiDigits(raw).replace(/\D/g, "")
  if (!digits) return ""
  // * Keep as string — Number() drops leading zeros and breaks mid-typing
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, "٬")
  return grouped.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit)
}

function parseAmount(raw: string): number | null {
  const digits = toAsciiDigits(raw).replace(/\D/g, "")
  if (!digits) return null
  const value = Number(digits)
  return Number.isFinite(value) && value > 0 ? value : null
}

function jalaliToIso(value: string): string | null {
  const date = parseJalaliDate(value)
  if (!date) return null
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function CashTransactionDialog({
  open,
  onOpenChange,
}: CashTransactionDialogProps) {
  const createTx = useCreateTransaction()
  const [kind, setKind] = useState<CashKind>("deposit")
  const [amount, setAmount] = useState("")
  const [date, setDate] = useState(() => formatJalaliDate(new Date()))
  const [note, setNote] = useState("")
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setKind("deposit")
    setAmount("")
    setDate(formatJalaliDate(new Date()))
    setNote("")
    setLocalError(null)
  }, [open])

  const submitting = createTx.isPending
  const amountValue = parseAmount(amount)
  const isoDate = jalaliToIso(date)
  const minResult = validateMinAmount(amountValue)
  const canSubmit =
    amountValue != null && minResult.ok && !!isoDate && !submitting

  async function handleSubmit() {
    setLocalError(null)
    if (amountValue == null) {
      setLocalError("مبلغ معتبر وارد کنید.")
      return
    }
    if (!minResult.ok) {
      setLocalError(minResult.message)
      return
    }
    if (!isoDate) {
      setLocalError("تاریخ معتبر وارد کنید.")
      return
    }

    try {
      await createTx.mutateAsync(
        buildTransactionPayload({
          transaction_type: kind,
          total_amount: amountValue,
          transaction_date: isoDate,
          notes: note.trim(),
        })
      )
      onOpenChange(false)
    } catch {
      // toast handled in useCreateTransaction.onError
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle>ثبت تراکنش نقدی</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2">
          <KindButton
            active={kind === "deposit"}
            label="واریز"
            tone="deposit"
            icon={<ArrowDownToLineIcon className="size-4" aria-hidden />}
            onClick={() => setKind("deposit")}
            disabled={submitting}
          />
          <KindButton
            active={kind === "withdraw"}
            label="برداشت"
            tone="withdraw"
            icon={<ArrowUpFromLineIcon className="size-4" aria-hidden />}
            onClick={() => setKind("withdraw")}
            disabled={submitting}
          />
        </div>

        <div className="flex flex-col gap-4">
          <div className="space-y-2">
            <Label htmlFor="cash-amount">مبلغ (تومان)</Label>
            <InputGroup className="h-10 bg-background font-sans">
              <InputGroupAddon align="inline-start" className="ps-3 pe-2.5">
                <CrosshairIcon className="size-3.5" aria-hidden />
              </InputGroupAddon>
              <InputGroupInput
                id="cash-amount"
                value={amount}
                onChange={(event) => setAmount(formatAmount(event.target.value))}
                inputMode="numeric"
                disabled={submitting}
                className="font-sans text-sm tabular-nums"
              />
            </InputGroup>
            {!minResult.ok ? (
              <p className="text-xs text-loss" role="alert">
                {minResult.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cash-date">تاریخ</Label>
            <JalaliDatePicker
              id="cash-date"
              value={date}
              onValueChange={setDate}
              size="default"
              disabled={submitting}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cash-note">یادداشت (اختیاری)</Label>
            <Textarea
              id="cash-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="توضیحات مربوط به تراکنش..."
              disabled={submitting}
              className="min-h-24 resize-none bg-background"
            />
          </div>
        </div>

        {localError ? (
          <p className="text-sm text-loss" role="alert">
            {localError}
          </p>
        ) : null}

        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-3 text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-200"
        >
          <TriangleAlertIcon
            className="mt-1 size-5 shrink-0"
            aria-hidden
          />
          <p className="text-base leading-8 font-medium">
            کاربر گرامی، لطفاً میزان سرمایهٔ دلخواهی را که با آن در بازارهای
            مالی فعالیت می‌کنید وارد نمایید تا پس از اقدام در بخش «افزودن
            معامله»، عملکرد شما در بازارها محاسبه شود. توجه داشته باشید پس از
            ثبت مبلغ، به هیچ درگاه پرداختی متصل نمی‌شوید و هیچ مبلغی را پرداخت
            نمی‌کنید.
          </p>
        </div>

        <div className="flex w-full gap-2">
          <Button
            type="button"
            size="lg"
            className="h-11 flex-1 bg-amber-400 text-amber-950 hover:bg-amber-300"
            disabled={!canSubmit}
            onClick={() => void handleSubmit()}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال ثبت...
              </>
            ) : (
              "تایید و ثبت"
            )}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="h-11 flex-1 border-gain/50 text-gain hover:bg-gain/10 hover:text-gain"
            disabled={submitting}
            onClick={() => onOpenChange(false)}
          >
            انصراف
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function KindButton({
  active,
  label,
  tone,
  icon,
  onClick,
  disabled,
}: {
  active: boolean
  label: string
  tone: CashKind
  icon: ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
        active &&
          tone === "deposit" &&
          "border-gain bg-gain text-white shadow-sm",
        active &&
          tone === "withdraw" &&
          "border-amber-500 bg-amber-500 text-amber-950 shadow-sm",
        !active &&
          "border-border bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
      )}
    >
      {icon}
      {label}
    </button>
  )
}
