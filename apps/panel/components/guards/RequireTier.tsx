"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { useAuth } from "@/features/auth/AuthProvider"
import { Button } from "@workspace/ui/components/button"

type RequireTierProps = {
  tier: "premium" | "vip"
  children: ReactNode
}

export function RequireTier({ tier, children }: RequireTierProps) {
  const { hasTier, status } = useAuth()

  if (status === "loading") {
    return (
      <div className="text-sm text-muted-foreground">در حال بارگذاری...</div>
    )
  }

  if (!hasTier(tier)) {
    const label = tier === "vip" ? "VIP" : "پریمیوم"
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 p-6 text-center">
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
