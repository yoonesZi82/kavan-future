"use client"

import type { ReactNode } from "react"
import { RequireAuth } from "@/components/guards/RequireAuth"

/** Match proxy: skip RequireAuth while register/login APIs are broken. */
const AUTH_GATE_ENABLED = false

export function DashboardAuthShell({ children }: { children: ReactNode }) {
  if (!AUTH_GATE_ENABLED) {
    return <>{children}</>
  }
  return <RequireAuth>{children}</RequireAuth>
}
