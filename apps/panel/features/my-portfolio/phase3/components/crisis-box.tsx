"use client"

import { AlertTriangle } from "lucide-react"
import { formatToman, safeText } from "@/lib/format"
import type { CrisisSignal } from "../types"

export function CrisisBox({ crisis }: { crisis: CrisisSignal | undefined }) {
  if (!crisis?.is_active) return null

  return (
    <div
      className="flex gap-3 rounded-xl border border-orange-500/40 bg-orange-500/10 p-3"
      role="alert"
    >
      <AlertTriangle
        className="mt-0.5 size-5 shrink-0 text-orange-600"
        aria-hidden
      />
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-bold text-orange-700 dark:text-orange-400">
          {safeText(crisis.message)}
        </p>
        <p className="text-xs text-muted-foreground">
          نزدیک به {safeText(crisis.near_level)}
          {crisis.level_value != null
            ? ` — ${formatToman(crisis.level_value)}`
            : ""}
        </p>
      </div>
    </div>
  )
}
