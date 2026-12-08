"use client"

import type { ReactNode } from "react"
import { RequireAuth } from "@/components/guards/RequireAuth"

/** Match proxy: require login before rendering dashboard. */
const AUTH_GATE_ENABLED = true

export function DashboardAuthShell({ children }: { children: ReactNode }) {
  if (!AUTH_GATE_ENABLED) {
    return <>{children}</>
  }
  return <RequireAuth>{children}</RequireAuth>
}
