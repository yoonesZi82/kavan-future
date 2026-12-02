const tomanFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
})

const usdFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const percentFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
})

export function formatToman(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—"
  return tomanFormatter.format(Math.round(n))
}

export function formatUsd(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—"
  return `$${usdFormatter.format(n)}`
}

export function formatPercent(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—"
  return `${percentFormatter.format(n)}%`
}

export function formatQuantity(
  n: number | null | undefined,
  unit: string
): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—"
  const qty = new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 6,
  }).format(n)
  return unit ? `${qty} ${unit}` : qty
}

/** Gregorian date/ISO → Jalali display via Intl calendar. */
export function formatJalaliDate(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return "—"
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

const RELATIVE_DIVISIONS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] =
  [
    { amount: 60, unit: "second" },
    { amount: 60, unit: "minute" },
    { amount: 24, unit: "hour" },
    { amount: 7, unit: "day" },
    { amount: 4.34524, unit: "week" },
    { amount: 12, unit: "month" },
    { amount: Number.POSITIVE_INFINITY, unit: "year" },
  ]

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"

  const rtf = new Intl.RelativeTimeFormat("fa-IR", { numeric: "auto" })
  let duration = (date.getTime() - Date.now()) / 1000

  for (const division of RELATIVE_DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return rtf.format(Math.round(duration), division.unit)
    }
    duration /= division.amount
  }
  return "—"
}

export function safeText(value: unknown): string {
  if (value === null || value === undefined) return "—"
  if (typeof value === "string" && value.trim() === "") return "—"
  return String(value)
}

export function truncate(text: string | null | undefined, max: number): string {
  if (!text) return "—"
  if (text.length <= max) return text
  return `${text.slice(0, Math.max(0, max - 1))}…`
}
