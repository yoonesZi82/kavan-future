"use client"

import { LogOut, User } from "lucide-react"
import { useAuth } from "@/features/auth/AuthProvider"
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
  const { user, status, logout } = useAuth()

  if (status !== "authenticated" || !user) return null

  const display =
    user.name || user.username || user.email || "کاربر"

  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center gap-2 sm:flex">
        <span className="inline-flex size-8 items-center justify-center rounded-full bg-muted">
          <User className="size-4" />
        </span>
        <div className="leading-tight">
          <p className="max-w-[10rem] truncate text-sm font-medium">{display}</p>
          <span
            className={cn(
              "inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
              TIER_STYLES[user.tier]
            )}
          >
            {TIER_LABEL[user.tier]}
          </span>
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="خروج"
        onClick={() => void logout()}
      >
        <LogOut className="size-4" />
      </Button>
    </div>
  )
}
