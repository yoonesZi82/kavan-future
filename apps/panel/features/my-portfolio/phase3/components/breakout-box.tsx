"use client"

import { TrendingDown, TrendingUp } from "lucide-react"
import { formatToman, safeText } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"
import type { BreakoutSignal } from "../types"

export function BreakoutBox({
  breakout,
}: {
  breakout: BreakoutSignal | undefined
}) {
  if (!breakout?.is_active) return null

  const dir = (breakout.direction || "").toLowerCase()
  const isUp = dir === "up"
  const isDown = dir === "down"

  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border p-3",
        isUp && "border-gain/40 bg-gain/10",
        isDown && "border-loss/40 bg-loss/10",
        !isUp && !isDown && "border-border bg-muted/20"
      )}
      role="alert"
    >
      {isUp ? (
        <TrendingUp className="mt-0.5 size-5 shrink-0 text-gain" aria-hidden />
      ) : isDown ? (
        <TrendingDown className="mt-0.5 size-5 shrink-0 text-loss" aria-hidden />
      ) : null}
      <div className="min-w-0 space-y-1">
        <p
          className={cn(
            "text-sm font-bold",
            isUp && "text-gain",
            isDown && "text-loss"
          )}
        >
          {isUp ? "↑ " : isDown ? "↓ " : ""}
          {safeText(breakout.message)}
        </p>
        <p className="text-xs text-muted-foreground">
          {safeText(breakout.level_type)}
          {breakout.level_value != null
            ? ` — ${formatToman(breakout.level_value)}`
            : ""}
        </p>
      </div>
    </div>
  )
}
