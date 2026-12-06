import { pnlColor } from "@/lib/colors"
import { formatPercent, formatUsd } from "@/lib/format"

export type DeltaDirection = "up" | "down" | "flat"

export function deltaDirection(n: number | null | undefined): DeltaDirection {
  if (n === null || n === undefined || n === 0 || Number.isNaN(n)) return "flat"
  return n > 0 ? "up" : "down"
}

export function deltaArrow(n: number | null | undefined): string {
  const d = deltaDirection(n)
  if (d === "up") return "▲"
  if (d === "down") return "▼"
  return ""
}

/** e.g. ▲ $12.50 or ▼ -3.20% */
export function formatDeltaUsd(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—"
  const arrow = deltaArrow(n)
  return `${arrow ? `${arrow} ` : ""}${formatUsd(Math.abs(n))}`.replace(
    "$-",
    "-$"
  )
}

export function formatDeltaPercent(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—"
  const arrow = deltaArrow(n)
  return `${arrow ? `${arrow} ` : ""}${formatPercent(n)}`
}

export function deltaTextClass(n: number | null | undefined): string {
  return pnlColor(n)
}
