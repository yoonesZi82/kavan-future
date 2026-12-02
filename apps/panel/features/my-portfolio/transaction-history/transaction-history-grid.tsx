"use client"

import { QueryErrorState } from "@/components/feedback/query-error-state"
import { useTransactions } from "@/features/my-portfolio/transactions/hooks"
import { TransactionsTable } from "@/features/my-portfolio/transactions/components/transactions-table"
import type { PortfolioTransaction } from "@/features/my-portfolio/transactions/types"

export function TransactionHistoryGrid() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useTransactions()
  const transactions = (data?.transactions ??
    (Array.isArray(data) ? data : [])) as PortfolioTransaction[]

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted" />
  }

  if (isError) {
    return (
      <QueryErrorState
        error={error}
        titleOverride="تاریخچه تراکنش‌ها بارگذاری نشد"
        isRetrying={isFetching}
        onRetry={() => void refetch()}
      />
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">تاریخچه تراکنش‌ها</h1>
      <TransactionsTable transactions={transactions} />
    </div>
  )
}
