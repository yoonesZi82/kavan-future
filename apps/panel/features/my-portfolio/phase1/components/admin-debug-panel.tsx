"use client"

import { useAuth } from "@/features/auth/AuthProvider"
import { safeText } from "@/lib/format"
import type { Phase1Data } from "../types"

export function AdminDebugPanel({ data }: { data: Phase1Data }) {
  const { user } = useAuth()
  if (!user?.isAdmin) return null

  return (
    <details className="rounded-xl border bg-muted/20 p-3 text-xs">
      <summary className="cursor-pointer font-medium">
        پنل دیباگ ادمین
      </summary>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <p>usdt_source: {safeText(data.usdt_source)}</p>
        <p>usdt_as_of_date: {safeText(data.usdt_as_of_date)}</p>
        <p>
          historical_usd_days_count:{" "}
          {safeText(data.historical_usd_days_count)}
        </p>
        <pre className="overflow-auto rounded-md bg-background p-2 sm:col-span-2">
          {JSON.stringify(
            {
              current_prices: data.current_prices,
              asset_currencies: data.asset_currencies,
            },
            null,
            2
          )}
        </pre>
      </div>
    </details>
  )
}
