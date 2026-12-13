"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/features/auth/AuthProvider"
import { SESSION_FLAG_COOKIE } from "@/lib/auth/cookie-names"
import { getLoginUrl } from "@/lib/env"
import { safePanelNextPath } from "@/lib/safe-next-path"

const HANDOFF_KEY = "kf_auth_handoff"

type Handoff = { access: string; next: string }

/** Module-level so React Strict Mode remounts share one in-flight handoff. */
let handoffPromise: Promise<void> | null = null

/**
 * Read access from the URL hash once and stash it in sessionStorage so a
 * remount after hash clear can still finish login.
 */
function consumeHandoff(): Handoff | null {
  if (typeof window === "undefined") return null

  try {
    const cached = sessionStorage.getItem(HANDOFF_KEY)
    if (cached) {
      const parsed = JSON.parse(cached) as Partial<Handoff>
      if (typeof parsed.access === "string" && parsed.access.trim()) {
        return {
          access: parsed.access,
          next: safePanelNextPath(
            typeof parsed.next === "string" ? parsed.next : "/"
          ),
        }
      }
    }
  } catch {
    // ignore corrupt cache
  }

  const rawHash = window.location.hash.replace(/^#/, "")
  if (!rawHash) return null

  const params = new URLSearchParams(rawHash)
  const access = params.get("access")?.trim() || ""
  const next = safePanelNextPath(params.get("next"))

  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}`
  )

  if (!access) return null

  const handoff: Handoff = { access, next }
  try {
    sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(handoff))
  } catch {
    // private mode / quota — continue with in-memory value
  }
  return handoff
}

function markPanelSessionFlag() {
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${SESSION_FLAG_COOKIE}=1; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 14}${secure}`
}

/**
 * Receives access token from web login via URL hash only.
 * Refresh must never appear here.
 */
export default function AuthCallbackPage() {
  const { setSessionFromAccess } = useAuth()
  const router = useRouter()
  const [message, setMessage] = useState("در حال تکمیل ورود...")

  useEffect(() => {
    const handoff = consumeHandoff()

    if (!handoff) {
      const timer = window.setTimeout(() => {
        if (handoffPromise) return
        if (consumeHandoff()) return
        setMessage("توکن دسترسی یافت نشد. بازگشت به ورود...")
        window.location.assign(getLoginUrl())
      }, 100)
      return () => window.clearTimeout(timer)
    }

    if (!handoffPromise) {
      handoffPromise = (async () => {
        markPanelSessionFlag()
        await setSessionFromAccess(handoff.access)
        try {
          sessionStorage.removeItem(HANDOFF_KEY)
        } catch {
          // ignore
        }
        const dest = safePanelNextPath(handoff.next)
        // Soft navigate so the in-memory access token survives
        router.replace(dest)
      })().catch(() => {
        handoffPromise = null
        setMessage("ورود ناموفق بود.")
        window.location.assign(getLoginUrl())
      })
    }
  }, [router, setSessionFromAccess])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
      {message}
    </div>
  )
}
