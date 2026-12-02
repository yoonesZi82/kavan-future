"use client"

import { formatToman } from "@/lib/format"
import { useUsdIrrRate } from "../hooks"

export function UsdIrrBadge() {
  const rate = useUsdIrrRate()
  return (
    <span className="inline-flex items-center rounded-md border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-xs text-sky-800 dark:text-sky-200">
      دلار: {rate === null ? "—" : `${formatToman(rate)} تومان`}
    </span>
  )
}
