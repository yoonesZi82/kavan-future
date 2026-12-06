"use client"

import { AlertTriangle } from "lucide-react"
import { formatJalaliDate, formatRelativeTime } from "@/lib/format"
import { cn } from "@workspace/ui/lib/utils"
import type { Phase2Alert } from "../types"

export function AlertsBox({ alerts }: { alerts: Phase2Alert[] | undefined }) {
  if (!alerts || alerts.length === 0) return null

  return (
    <section className="space-y-2" aria-label="هشدارهای سبد">
      {alerts.map((alert, idx) => {
        const type = (alert.alert_type || "").toLowerCase()
        const isDrawdown = type.includes("drawdown")
        return (
          <div
            key={`${alert.started_at ?? idx}-${alert.alert_type ?? ""}`}
            className={cn(
              "flex gap-3 rounded-xl border p-3",
              isDrawdown
                ? "border-loss/40 bg-loss/10"
                : "border-orange-500/40 bg-orange-500/10"
            )}
          >
            <AlertTriangle
              className={cn(
                "mt-0.5 size-5 shrink-0",
                isDrawdown ? "text-loss" : "text-orange-600"
              )}
              aria-hidden
            />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-bold">{alert.message}</p>
              <p className="text-xs text-muted-foreground">
                {alert.started_at
                  ? formatRelativeTime(alert.started_at) !== "—"
                    ? formatRelativeTime(alert.started_at)
                    : formatJalaliDate(alert.started_at)
                  : "—"}
              </p>
            </div>
          </div>
        )
      })}
    </section>
  )
}
