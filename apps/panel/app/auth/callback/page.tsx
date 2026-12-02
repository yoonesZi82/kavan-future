"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/features/auth/AuthProvider"
import { getLoginUrl } from "@/lib/env"

/**
 * Receives access token from web login via URL hash only.
 * Refresh must never appear here.
 */
export default function AuthCallbackPage() {
  const { setSessionFromAccess } = useAuth()
  const [message, setMessage] = useState("در حال تکمیل ورود...")

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        const hash = window.location.hash.replace(/^#/, "")
        const params = new URLSearchParams(hash)
        const access = params.get("access")
        const next = params.get("next") || "/"

        // Clear hash immediately so tokens are not kept in history longer than needed
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`
        )

        if (!access) {
          setMessage("توکن دسترسی یافت نشد. بازگشت به ورود...")
          window.location.assign(getLoginUrl())
          return
        }

        await setSessionFromAccess(access)
        if (!cancelled) {
          window.location.replace(next.startsWith("/") ? next : "/")
        }
      } catch {
        if (!cancelled) {
          setMessage("ورود ناموفق بود.")
          window.location.assign(getLoginUrl())
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [setSessionFromAccess])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
      {message}
    </div>
  )
}
