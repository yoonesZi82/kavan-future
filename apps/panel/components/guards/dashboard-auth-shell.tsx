"use client"

import type { ReactNode } from "react"
import { RequireAuth } from "@/components/guards/RequireAuth"

type DashboardAuthShellProps = {
  children: ReactNode
  /** Mirror proxy IS_CHECK_AUTH — when false, skip client RequireAuth. */
  authGateEnabled?: boolean
}

export function DashboardAuthShell({
  children,
  authGateEnabled = false,
}: DashboardAuthShellProps) {
  if (!authGateEnabled) {
    return <>{children}</>
  }
  return <RequireAuth>{children}</RequireAuth>
}
