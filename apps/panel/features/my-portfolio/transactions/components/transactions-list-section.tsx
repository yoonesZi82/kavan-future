"use client"

import { QueryErrorState } from "@/components/feedback/query-error-state"
import { useTransactions } from "@/features/my-portfolio/transactions/hooks"
import { TransactionsTable } from "@/features/my-portfolio/transactions/components/transactions-table"
import type { PortfolioTransaction } from "@/features/my-portfolio/transactions/types"

type TransactionsListSectionProps = {
  onRowClick?: (id: string | number) => void
  onEdit?: (tx: PortfolioTransaction) => void
}

/**
 * GET /api/portfolio/transactions/ — fetched automatically on mount, and
 * refetched whenever `useCreateTransaction` invalidates the transactions key
 * (e.g. after a deposit/withdraw modal closes successfully).
 */
export function TransactionsListSection({
  onRowClick,
  onEdit,
}: TransactionsListSectionProps) {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useTransactions()
  const transactions = (data?.transactions ?? []) as PortfolioTransaction[]

  return (
    <section className="space-y-3" aria-busy={isFetching}>
      <h2 className="text-base font-semibold">لیست تراکنش‌ها</h2>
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
          pageSize={5}
          onRowClick={onRowClick}
          onEdit={onEdit}
        />
      )}
    </section>
  )
}
