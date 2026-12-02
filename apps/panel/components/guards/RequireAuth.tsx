"use client"

import type { ReactNode } from "react"
import { useAuth } from "@/features/auth/AuthProvider"
import { getLoginUrl } from "@/lib/env"

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth()

  if (status === "loading") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        در حال بررسی ورود...
      </div>
    )
  }

  if (status === "unauthenticated") {
    if (typeof window !== "undefined") {
      const next = `${window.location.pathname}${window.location.search}`
      window.location.assign(getLoginUrl(next))
    }
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        در حال انتقال به صفحه ورود...
      </div>
    )
  }

  return <>{children}</>
}
