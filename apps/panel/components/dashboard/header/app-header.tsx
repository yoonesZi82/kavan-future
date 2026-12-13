"use client"

import { BellIcon, MaximizeIcon } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { SidebarTrigger } from "@workspace/ui/components/sidebar"
import { DASHBOARD_HEADER_HEIGHT_CLASS } from "@/components/dashboard/shell/chrome"
import { HeaderLastSynced } from "@/components/dashboard/header/header-last-synced"
import { MarketStatus } from "@/components/dashboard/header/market-status"
import { AnimatedThemeToggler } from "@workspace/ui/components/animated-theme-toggler"
import { UserMenu } from "@/features/auth/components/user-menu"

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div
        className={`flex w-full items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 md:gap-4 md:px-6 ${DASHBOARD_HEADER_HEIGHT_CLASS}`}
      >
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <SidebarTrigger className="hidden md:inline-flex" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold">داده محور</p>
            <HeaderLastSynced />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <MarketStatus />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="تمام‌صفحه"
            className="hidden md:inline-flex"
          >
            <MaximizeIcon />
          </Button>
          <AnimatedThemeToggler />
          <UserMenu />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="اعلان‌ها"
            className="relative"
          >
            <BellIcon />
            <Badge className="absolute -top-1 -left-1 size-4 justify-center rounded-full p-0 text-[10px]">
              ۳
            </Badge>
          </Button>
        </div>
      </div>
    </header>
  )
}
