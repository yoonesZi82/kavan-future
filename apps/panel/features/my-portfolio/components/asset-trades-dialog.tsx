"use client"

import { useMemo } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { getAssetLabel, normalizeGoldSymbol } from "@/lib/asset-labels"
import { useTransactions } from "@/features/my-portfolio/transactions/hooks"
import { TransactionsTable } from "@/features/my-portfolio/transactions/components/transactions-table"
import type { PortfolioTransaction } from "@/features/my-portfolio/transactions/types"

type AssetTradesDialogProps = {
  /** Raw API symbol; the dialog is closed when null. */
  asset: string | null
  onOpenChange: (open: boolean) => void
  onEdit: (tx: PortfolioTransaction) => void
}

/** "ویرایش": the real transactions of one asset, each editable. */
export function AssetTradesDialog({
  asset,
  onOpenChange,
  onEdit,
}: AssetTradesDialogProps) {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useTransactions()

  const rows = useMemo(() => {
    if (!asset) return []
    const key = normalizeGoldSymbol(asset)
    const all = (data?.transactions ?? []) as PortfolioTransaction[]
    return all.filter((tx) => tx.asset && normalizeGoldSymbol(tx.asset) === key)
  }, [asset, data?.transactions])

  return (
    <Dialog open={asset !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>معاملات {getAssetLabel(asset)}</DialogTitle>
          <DialogDescription>
            برای اصلاح هر معامله، روی «ویرایش» همان ردیف بزنید.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
        ) : isError ? (
          <QueryErrorState
            error={error}
            titleOverride="معاملات بارگذاری نشد"
            isRetrying={isFetching}
            onRetry={() => void refetch()}
          />
        ) : (
          <TransactionsTable
            rows={rows}
            pageSize={5}
            onEdit={(tx) => {
              onOpenChange(false)
              onEdit(tx)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
