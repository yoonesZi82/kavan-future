"use client"

import type { ReactNode } from "react"
import { DirectionProvider } from "@workspace/ui/components/direction"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { QueryProvider } from "@/components/providers/query-provider"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { GlobalSearchProvider } from "@/components/dashboard/search/global-search-context"
import { GlobalSearchDialog } from "@/components/dashboard/search/global-search-dialog"
import { AuthProvider } from "@/features/auth/AuthProvider"
import { Toaster } from "sonner"

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <DirectionProvider direction="rtl">
        <QueryProvider>
          <AuthProvider>
            <GlobalSearchProvider>
              <TooltipProvider>
                {children}
                <GlobalSearchDialog />
                <Toaster richColors position="top-center" dir="rtl" />
              </TooltipProvider>
            </GlobalSearchProvider>
          </AuthProvider>
        </QueryProvider>
      </DirectionProvider>
    </ThemeProvider>
  )
}
