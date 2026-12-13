"use client"

import { useState } from "react"
import { LogOut, Settings } from "lucide-react"
import { useAuth } from "@/features/auth/AuthProvider"
import { AccountDialog } from "@/features/auth/components/account-dialog"
import { LogoutConfirmDialog } from "@/features/auth/components/logout-confirm-dialog"
import {
  getUserDisplayName,
  getUserInitials,
  getUserRoleLabel,
} from "@/features/auth/user-display"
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

/**
 * Header user block. Renders nothing for guests / while loading — the sidebar
 * header owns the guest placeholder.
 */
export function UserMenu() {
  const { user, status, tier } = useAuth()
  const [accountOpen, setAccountOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  if (status !== "authenticated" || !user) return null

  const knownTier: SubscriptionTier | null =
    tier === "unknown" || tier === "loading" ? null : tier

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <div className="flex items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
          {getUserInitials(user)}
        </span>
        <div className="hidden min-w-0 leading-tight sm:block">
          <p className="max-w-[10rem] truncate text-sm font-medium">
            {getUserDisplayName(user)}
          </p>
          <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="truncate">{getUserRoleLabel(user)}</span>
            {knownTier ? (
              <span
                className={cn(
                  "inline-flex rounded-md px-1.5 py-0.5 font-semibold",
                  TIER_STYLES[knownTier]
                )}
              >
                {TIER_LABEL[knownTier]}
              </span>
            ) : null}
          </p>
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
