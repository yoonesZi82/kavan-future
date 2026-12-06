"use client"

import type { Phase3Signals } from "../types"
import { BreakoutBox } from "./breakout-box"
import { CrisisBox } from "./crisis-box"
import { RiskCard } from "./risk-card"

export function SignalsPanel({
  signals,
}: {
  signals: Phase3Signals | undefined
}) {
  if (!signals) return null

  const crisisActive = !!signals.crisis?.is_active
  const breakoutActive = !!signals.breakout?.is_active
  const bothInactive = !crisisActive && !breakoutActive

  return (
    <section className="space-y-3" aria-label="سیگنال‌های فاز ۳">
      {bothInactive ? (
        <p className="rounded-xl border border-dashed px-3 py-2 text-sm text-muted-foreground">
          وضعیت عادی
        </p>
      ) : (
        <>
          <CrisisBox crisis={signals.crisis} />
          <BreakoutBox breakout={signals.breakout} />
        </>
      )}
      <RiskCard risk={signals.risk} />
    </section>
  )
}
