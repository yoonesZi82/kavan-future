"use client"

import type { ReactNode } from "react"
import { useAuth } from "@/features/auth/AuthProvider"

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, status } = useAuth()

  if (status === "loading") {
    return <div className="text-sm text-muted-foreground">در حال بررسی...</div>
  }

  if (!user?.isAdmin) {
    return (
      <div className="rounded-xl border border-dashed p-6 text-center text-sm">
        دسترسی ادمین لازم است.
      </div>
    )
  }

  return <>{children}</>
}
