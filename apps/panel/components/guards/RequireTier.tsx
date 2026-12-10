"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { useAuth } from "@/features/auth/AuthProvider"
import { useTier } from "@/features/auth/use-tier"
import { Button } from "@workspace/ui/components/button"

type RequireTierProps = {
  tier: "premium" | "vip"
  children: ReactNode
}

export function RequireTier({ tier, children }: RequireTierProps) {
  const { status } = useAuth()
  const { isResolved, hasTier, tier: current } = useTier()

  // Neutral skeleton while the session or tier is unresolved — never flash an upsell.
  if (status === "loading" || (status === "authenticated" && !isResolved)) {
    return (
      <div
        className="h-24 animate-pulse rounded-xl bg-muted/40"
        aria-busy="true"
        aria-label="در حال بررسی سطح اشتراک"
      />
    )
  }

  if (!hasTier(tier)) {
    const label = tier === "vip" ? "VIP" : "پریمیوم"
    return (
      <div
        className="rounded-xl border border-dashed bg-muted/30 p-6 text-center"
        data-current-tier={current}
      >
        <p className="text-base font-semibold">نیاز به اشتراک {label}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          برای دسترسی به این بخش، اشتراک خود را ارتقا دهید.
        </p>
        <Button className="mt-4" render={<Link href="/subscriptions" />}>
          مشاهده تعرفه‌ها
        </Button>
      </div>
    )
  }

  return <>{children}</>
}
