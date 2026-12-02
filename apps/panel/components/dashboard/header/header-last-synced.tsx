"use client"

import { useEffect, useState } from "react"
import {
  unwrapPhase1,
  usePortfolioPhase1,
} from "@/features/my-portfolio/phase1/hooks"
import { formatRelativeTime } from "@/lib/format"

export function HeaderLastSynced() {
  const { data, isPending, isError } = usePortfolioPhase1()
  const [, setTick] = useState(0)

  const { lastSyncedAt } = unwrapPhase1(data)

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 30_000)
    return () => window.clearInterval(id)
  }, [])

  if (isPending) {
    return (
      <span
        className="hidden min-h-[14px] w-[9.5rem] animate-pulse rounded bg-muted md:block"
        aria-hidden
      />
    )
  }

  if (isError || !lastSyncedAt) {
    return (
      <p className="hidden min-h-[14px] text-[11px] text-muted-foreground md:block">
        آخرین به‌روزرسانی: —
      </p>
    )
  }

  return (
    <p
      className="hidden min-h-[14px] truncate text-[11px] text-muted-foreground md:block"
      title={lastSyncedAt}
    >
      آخرین به‌روزرسانی: {formatRelativeTime(lastSyncedAt)}
    </p>
  )
}
