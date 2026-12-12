"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { LayoutGroup } from "framer-motion"
import { CircleHelpIcon, LogOutIcon } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@workspace/ui/components/sidebar"
import { DASHBOARD_HEADER_HEIGHT_CLASS } from "@/components/dashboard/shell/chrome"
import { navItems } from "@/components/dashboard/nav/nav-items"
import { SidebarLiveClock } from "@/components/dashboard/sidebar/sidebar-live-clock"
import { SidebarNavItem } from "@/components/dashboard/sidebar/sidebar-nav-item"
import { SidebarSearch } from "@/components/dashboard/sidebar/sidebar-search"
import { useAuth } from "@/features/auth/AuthProvider"
import { LogoutConfirmDialog } from "@/features/auth/components/logout-confirm-dialog"
import {
  getUserDisplayName,
  getUserInitials,
  getUserRoleLabel,
} from "@/features/auth/user-display"

export function AppSidebar() {
  const pathname = usePathname()
  const { isMobile } = useSidebar()
  const { user, status } = useAuth()
  const [logoutOpen, setLogoutOpen] = useState(false)

  // * Mobile uses floating dock instead of Sheet sidebar
  if (isMobile) return null

  // Guest fallback: auth gate can be off (IS_CHECK_AUTH=false) with no session.
  const displayName = user ? getUserDisplayName(user) : "مهمان"
  const initials = user ? getUserInitials(user) : "؟"
  const roleLabel = user ? getUserRoleLabel(user) : "وارد نشده‌اید"
  const loading = status === "loading"

  return (
    <Sidebar
      side="right"
      collapsible="icon"
      className="overflow-hidden border-sidebar-border"
    >
      <SidebarHeader
        className={`justify-center border-b border-sidebar-border p-0 px-2 ${DASHBOARD_HEADER_HEIGHT_CLASS}`}
      >
        <div className="flex items-center gap-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-bold text-sidebar-primary">
            {loading ? (
              <span className="size-4 animate-pulse rounded-full bg-sidebar-border" />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
            {loading ? (
              <>
                <span className="mb-1 block h-3 w-24 animate-pulse rounded bg-sidebar-border" />
                <span className="hidden h-2.5 w-14 animate-pulse rounded bg-sidebar-border md:block" />
              </>
            ) : (
              <>
                <p className="truncate text-xs font-medium text-sidebar-foreground">
                  {displayName}
                </p>
                <SidebarLiveClock className="md:hidden" />
                <p className="hidden truncate text-[10px] text-muted-foreground md:block">
                  {roleLabel}
                </p>
              </>
            )}
          </div>
          <SidebarSearch />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <LayoutGroup id="sidebar-nav">
              <SidebarMenu className="gap-1">
                {navItems.map((item) => {
                  const isActive =
                    item.enabled &&
                    (item.href === "/"
                      ? pathname === "/"
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`))
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarNavItem item={item} isActive={isActive} />
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </LayoutGroup>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="راهنما">
              <CircleHelpIcon />
              <span>راهنما</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="خروج"
              onClick={() => setLogoutOpen(true)}
            >
              <LogOutIcon />
              <span>خروج</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <LogoutConfirmDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </Sidebar>
  )
}
