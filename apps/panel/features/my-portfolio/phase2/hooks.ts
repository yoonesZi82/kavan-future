"use client"

import { useQuery } from "@tanstack/react-query"
import { queryKeys } from "@/lib/api/query-keys"
import { getPortfolioPhase2, type Phase2Params } from "./api"

export function usePortfolioPhase2(params: Phase2Params) {
  return useQuery({
    queryKey: queryKeys.portfolio.phase2(params as Record<string, unknown>),
    queryFn: () => getPortfolioPhase2(params),
  })
}
