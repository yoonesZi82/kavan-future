"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { isApiError } from "@/lib/api/errors"
import { queryKeys } from "@/lib/api/query-keys"
import { setPhase1Cache } from "@/features/my-portfolio/phase1/hooks"
import type { Phase1Data, Phase1Response } from "@/features/my-portfolio/phase1/types"
import { readSyncStatus } from "@/features/my-portfolio/sync"
import { createTransaction, getTransactions } from "./api"
import { deleteTransaction } from "./delete-transaction"
import type { CreateTransactionBody } from "./types"

export function useTransactions() {
  return useQuery({
    queryKey: queryKeys.portfolio.transactions(),
    queryFn: getTransactions,
  })
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string | number) => deleteTransaction(id),
    onSuccess: () => {
      toast.success("تراکنش حذف شد.")
      void queryClient.invalidateQueries({
        queryKey: queryKeys.portfolio.transactions(),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.portfolio.phase1(),
      })
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.portfolio.all, "phase2"],
      })
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.portfolio.all, "phase3"],
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.portfolio.phase4(),
      })
    },
    onError: (error) => {
      toast.error(isApiError(error) ? error.message : "حذف تراکنش ناموفق بود.")
    },
  })
}

export function useCreateTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreateTransactionBody) => createTransaction(body),
    onSuccess: (data) => {
      const message =
        typeof data.message === "string"
          ? data.message
          : "معامله با موفقیت ثبت شد."
      toast.success(message)

      const sync = readSyncStatus(data)
      if (sync.ok) {
        toast.success(
          sync.message ?? "تراکنش ثبت شد و محاسبات سبد به‌روزرسانی گردید"
        )
      } else {
        toast.warning(
          sync.message ?? "تراکنش ثبت شد اما همگام‌سازی فاز ۲ کامل نشد."
        )
      }

      if (data.phase1) {
        setPhase1Cache(
          queryClient,
          data.phase1 as Phase1Response | Phase1Data
        )
      }

      void queryClient.invalidateQueries({
        queryKey: queryKeys.portfolio.transactions(),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.portfolio.phase1(),
      })
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.portfolio.all, "phase2"],
      })
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.portfolio.all, "phase3"],
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.portfolio.phase4(),
      })
    },
    onError: (error) => {
      toast.error(isApiError(error) ? error.message : "ثبت تراکنش ناموفق بود.")
    },
  })
}
