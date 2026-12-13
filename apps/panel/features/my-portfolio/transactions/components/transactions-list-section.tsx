"use client"

import { useState } from "react"
import { ListIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { useTransactions } from "@/features/my-portfolio/transactions/hooks"
import { TransactionsTable } from "@/features/my-portfolio/transactions/components/transactions-table"
import type { PortfolioTransaction } from "@/features/my-portfolio/transactions/types"

type TransactionsListSectionProps = {
  onRowClick?: (id: string | number) => void
  onEdit?: (tx: PortfolioTransaction) => void
}

/**
 * Button that opens a modal with GET /api/portfolio/transactions/.
 * The query still runs on mount (and after cash/trade mutations invalidate it)
 * so the modal opens with fresh cache.
 */
export function TransactionsListSection({
  onRowClick,
  onEdit,
}: TransactionsListSectionProps) {
  const [open, setOpen] = useState(false)
  const { data, isLoading, isError, error, refetch, isFetching } =
    useTransactions()
  const transactions = (data?.transactions ?? []) as PortfolioTransaction[]

  return (
    <>
      <div className="flex justify-start">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => setOpen(true)}
        >
          <ListIcon className="size-3.5" aria-hidden />
          لیست تراکنش‌ها
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl">
          <DialogHeader className="shrink-0 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
            <DialogTitle>لیست تراکنش‌ها</DialogTitle>
            <DialogDescription>
              تمام واریز، برداشت، خرید و فروش‌های ثبت‌شده در سبد شما.
            </DialogDescription>
          </DialogHeader>
          <div
            className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6"
            aria-busy={isFetching}
          >
            {isLoading ? (
              <div className="h-40 animate-pulse rounded-xl bg-muted" />
            ) : isError ? (
              <QueryErrorState
                error={error}
                titleOverride="لیست تراکنش‌ها بارگذاری نشد"
                isRetrying={isFetching}
                onRetry={() => void refetch()}
              />
            ) : (
              <TransactionsTable
                rows={transactions}
                pageSize={10}
                onRowClick={(id) => {
                  setOpen(false)
                  onRowClick?.(id)
                }}
                onEdit={(tx) => {
                  setOpen(false)
                  onEdit?.(tx)
                }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
