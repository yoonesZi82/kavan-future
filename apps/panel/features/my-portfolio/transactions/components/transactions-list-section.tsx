"use client"

import { useState } from "react"
import { ListIcon, Trash2Icon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { getAssetLabel } from "@/lib/asset-labels"
import {
  useDeleteTransaction,
  useTransactions,
} from "@/features/my-portfolio/transactions/hooks"
import { TransactionsTable } from "@/features/my-portfolio/transactions/components/transactions-table"
import { TradeImpactModal } from "@/features/my-portfolio/trade-impact/components/trade-impact-modal"
import type { PortfolioTransaction } from "@/features/my-portfolio/transactions/types"

/**
 * Button that opens a modal with GET /api/portfolio/transactions/.
 * Each row has a chart button (trade impact on portfolio performance) and a
 * delete button. The query still runs on mount (and after cash/trade
 * mutations invalidate it) so the modal opens with fresh cache.
 */
export function TransactionsListSection() {
  const [open, setOpen] = useState(false)
  const [impactId, setImpactId] = useState<string | number | null>(null)
  const [deleteTx, setDeleteTx] = useState<PortfolioTransaction | null>(null)
  const { data, isLoading, isError, error, refetch, isFetching } =
    useTransactions()
  const remove = useDeleteTransaction()
  const transactions = (data?.transactions ?? []) as PortfolioTransaction[]

  function openImpact(id: string | number) {
    setOpen(false)
    setImpactId(id)
  }

  function confirmDelete() {
    if (!deleteTx) return
    remove.mutate(deleteTx.id, {
      onSettled: () => setDeleteTx(null),
    })
  }

  return (
    <>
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
                onImpact={openImpact}
                onDelete={setDeleteTx}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteTx != null}
        onOpenChange={(o) => {
          if (!o && !remove.isPending) setDeleteTx(null)
        }}
      >
        <DialogContent className="sm:max-w-sm" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-loss/15 text-loss">
                <Trash2Icon className="size-3.5" aria-hidden />
              </span>
              حذف تراکنش
            </DialogTitle>
            <DialogDescription>
              {deleteTx?.asset
                ? `آیا از حذف تراکنش «${getAssetLabel(deleteTx.asset)}» مطمئن هستید؟`
                : "آیا از حذف این تراکنش مطمئن هستید؟"}{" "}
              این عمل قابل بازگشت نیست و عملکرد سبد دوباره محاسبه می‌شود.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-start">
            <Button
              type="button"
              variant="destructive"
              disabled={remove.isPending}
              onClick={confirmDelete}
            >
              حذف
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={remove.isPending}
              onClick={() => setDeleteTx(null)}
            >
              انصراف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <TradeImpactModal
        open={impactId != null}
        transactionId={impactId}
        onOpenChange={(o) => {
          if (!o) setImpactId(null)
        }}
      />
    </>
  )
}
