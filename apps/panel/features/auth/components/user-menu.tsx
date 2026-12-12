"use client"

import { useState } from "react"
import { LogOut, Settings, User } from "lucide-react"
import { useAuth } from "@/features/auth/AuthProvider"
import { AccountDialog } from "@/features/auth/components/account-dialog"
import { LogoutConfirmDialog } from "@/features/auth/components/logout-confirm-dialog"
import { getUserDisplayName } from "@/features/auth/user-display"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import type { SubscriptionTier } from "@/features/auth/types"

const TIER_STYLES: Record<SubscriptionTier, string> = {
  free: "bg-muted text-muted-foreground",
  premium: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  vip: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
}

const TIER_LABEL: Record<SubscriptionTier, string> = {
  free: "رایگان",
  premium: "پریمیوم",
  vip: "VIP",
}

export function UserMenu() {
  const { user, status, tier } = useAuth()
  const [accountOpen, setAccountOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  if (status !== "authenticated" || !user) return null

  const display = getUserDisplayName(user)
  const knownTier: SubscriptionTier | null =
    tier === "unknown" || tier === "loading" ? null : tier

  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center gap-2 sm:flex">
        <span className="inline-flex size-8 items-center justify-center rounded-full bg-muted">
          <User className="size-4" />
        </span>
        <div className="leading-tight">
          <p className="max-w-[10rem] truncate text-sm font-medium">{display}</p>
          {knownTier ? (
            <span
              className={cn(
                "inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                TIER_STYLES[knownTier]
              )}
            >
              {TIER_LABEL[knownTier]}
            </span>
          ) : (
            <span
              className="inline-block h-4 w-12 animate-pulse rounded-md bg-muted"
              aria-hidden
            />
          )}
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="تنظیمات حساب"
        onClick={() => setAccountOpen(true)}
      >
        <Settings className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="خروج"
        onClick={() => setLogoutOpen(true)}
      >
        <LogOut className="size-4" />
      </Button>
      <AccountDialog open={accountOpen} onOpenChange={setAccountOpen} />
      <LogoutConfirmDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </div>
  )
}
