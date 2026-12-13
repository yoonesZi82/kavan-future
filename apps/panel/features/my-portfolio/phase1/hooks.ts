"use client"

import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/api/query-keys"
import { setPortfolioId } from "@/features/my-portfolio/portfolio-session"
import { getPortfolioPhase1 } from "./api"
import { normalizePhase1Data } from "./normalize"
import type { Phase1Data, Phase1Response } from "./types"

export function unwrapPhase1(response: Phase1Response | undefined): {
  lastSyncedAt?: string
  data: Phase1Data
} {
  if (!response) return { data: {} }
  const nested = response.data
  if (nested && typeof nested === "object") {
    return {
      lastSyncedAt:
        typeof response.last_synced_at === "string"
          ? response.last_synced_at
          : undefined,
      data: normalizePhase1Data(nested as Phase1Data),
    }
  }
  // Flat fallback
  return {
    lastSyncedAt:
      typeof response.last_synced_at === "string"
        ? response.last_synced_at
        : undefined,
    data: normalizePhase1Data(response as Phase1Data),
  }
}

export function setPhase1Cache(
  queryClient: QueryClient,
  payload: Phase1Response | Phase1Data
): void {
  const asResponse =
    payload && typeof payload === "object" && "data" in payload
      ? (payload as Phase1Response)
      : ({ data: payload } as Phase1Response)

  queryClient.setQueryData(queryKeys.portfolio.phase1(), asResponse)
  const { data } = unwrapPhase1(asResponse)
  if (data.portfolio_id !== undefined) {
    setPortfolioId(data.portfolio_id)
  }
}

export function usePortfolioPhase1() {
  return useQuery({
    queryKey: queryKeys.portfolio.phase1(),
    queryFn: async () => {
      const res = await getPortfolioPhase1(false)
      const { data } = unwrapPhase1(res)
      if (data.portfolio_id !== undefined) setPortfolioId(data.portfolio_id)
      return res
    },
  })
}

export function useRefreshPhase1() {
  const queryClient = useQueryClient()
  return async () => {
    const res = await getPortfolioPhase1(true)
    setPhase1Cache(queryClient, res)
    return res
  }
}
