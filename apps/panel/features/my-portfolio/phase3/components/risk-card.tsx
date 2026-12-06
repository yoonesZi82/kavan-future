"use client"

import { formatPercent, safeText } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"
import { colorHintClasses } from "../color-hint"
import type { RiskSignal } from "../types"

export function RiskCard({ risk }: { risk: RiskSignal | undefined }) {
  if (!risk) return null

  const hint = colorHintClasses(risk.color_hint, risk.hint_color)
  const drawdown =
    risk.drawdown_percent != null
      ? -Math.abs(risk.drawdown_percent)
      : null

  return (
    <div className={cn("rounded-xl border p-4", hint.border, hint.bg)}>
      <p className="text-xs text-muted-foreground">ریسک / افت</p>
      <p className={cn("mt-1 text-2xl font-bold tabular-nums", hint.text)}>
        {formatPercent(drawdown)}
      </p>
      {risk.risk_label ? (
        <span
          className={cn(
            "mt-2 inline-flex rounded-md border px-2 py-0.5 text-xs font-medium",
            hint.border,
            hint.text
          )}
        >
          {safeText(risk.risk_label)}
        </span>
      ) : null}
      {risk.message ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {safeText(risk.message)}
        </p>
      ) : null}
    </div>
  )
}
