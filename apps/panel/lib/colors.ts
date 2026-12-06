export function pnlColor(n: number | null | undefined): string {
  if (n === null || n === undefined || n === 0) return "text-muted-foreground"
  return n > 0 ? "text-gain" : "text-loss"
}

export function pnlBg(n: number | null | undefined): string {
  if (n === null || n === undefined || n === 0) return "bg-muted"
  return n > 0 ? "bg-gain/10" : "bg-loss/10"
}

export const cashColor = {
  text: "text-sky-700 dark:text-sky-300",
  bg: "bg-sky-500/10",
  border: "border-sky-500/20",
} as const

/** Gold accent — active period tab, TWR line, trade-day marker */
export const goldAccent = {
  text: "text-amber-600 dark:text-amber-400",
  bg: "bg-amber-500/15",
  border: "border-amber-500/40",
  stroke: "#d4a017",
  fill: "rgba(212, 160, 23, 0.15)",
} as const

export type TransactionType = "buy" | "sell" | "deposit" | "withdraw"

export const transactionTypeColors: Record<
  TransactionType,
  { text: string; bg: string; border: string; label: string }
> = {
  buy: {
    text: "text-gain",
    bg: "bg-gain/10",
    border: "border-gain/20",
    label: "خرید",
  },
  sell: {
    text: "text-loss",
    bg: "bg-loss/10",
    border: "border-loss/20",
    label: "فروش",
  },
  deposit: {
    text: "text-sky-700 dark:text-sky-300",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    label: "واریز",
  },
  withdraw: {
    text: "text-orange-700 dark:text-orange-300",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
    label: "برداشت",
  },
}
