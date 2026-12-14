"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LineChartIcon, WalletIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { TransactionsListSection } from "@/features/my-portfolio/transactions/components/transactions-list-section"
import { CashTransactionDialog } from "./cash-transaction-dialog"

export function PortfolioToolbar() {
  const pathname = usePathname()
  const [cashOpen, setCashOpen] = useState(false)

  if (
    pathname.startsWith("/my-portfolio/history") ||
    pathname.startsWith("/my-portfolio/performance")
  ) {
    return null
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-start gap-2">
        <TransactionsListSection />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => setCashOpen(true)}
        >
          <WalletIcon className="size-3.5" aria-hidden />
          واریز / برداشت
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          nativeButton={false}
          className="gap-1.5"
          render={<Link href="/my-portfolio/performance" />}
        >
          <LineChartIcon className="size-3.5" aria-hidden />
          عملکرد سبد
        </Button>
      </div>

      <CashTransactionDialog open={cashOpen} onOpenChange={setCashOpen} />
    </>
  )
}
