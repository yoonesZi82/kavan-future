import { Suspense } from "react"
import { SidebarInset, SidebarProvider } from "@workspace/ui/components/sidebar"
import { AppHeader } from "@/components/dashboard/header/app-header"
import { AppSidebar } from "@/components/dashboard/sidebar/app-sidebar"
import { MobileFloatingNav } from "@/components/dashboard/nav/mobile-floating-nav"
import { PageTransition } from "@/components/dashboard/shell/page-transition"
import { DashboardAuthShell } from "@/components/guards/dashboard-auth-shell"
import { isAuthCheckEnabled } from "@/lib/env"

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <DashboardAuthShell authGateEnabled={isAuthCheckEnabled()}>
      <SidebarProvider className="min-h-svh">
        {/* usePathname suspends under dynamic [id] routes — wrap for Cache Components */}
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        {/* * No overflow here — sticky header breaks if an ancestor clips overflow */}
        <SidebarInset className="min-h-svh min-w-0 bg-background">
          <AppHeader />
          <div className="container max-w-none min-w-0 overflow-x-hidden px-4 py-4 pb-24 md:px-6 md:py-6 md:pb-6">
            <Suspense fallback={<div className="min-w-0">{children}</div>}>
              <PageTransition>{children}</PageTransition>
            </Suspense>
          </div>
        </SidebarInset>
        <Suspense fallback={null}>
          <MobileFloatingNav />
        </Suspense>
      </SidebarProvider>
    </DashboardAuthShell>
  )
}
