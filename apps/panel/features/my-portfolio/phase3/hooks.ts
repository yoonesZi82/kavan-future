"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { queryKeys } from "@/lib/api/query-keys"
import { getPortfolioPhase3, type Phase3Params } from "./api"

export function usePortfolioPhase3(params: Phase3Params) {
  return useQuery({
    queryKey: queryKeys.portfolio.phase3(params as Record<string, unknown>),
    queryFn: () => getPortfolioPhase3(params),
    placeholderData: keepPreviousData,
  })
}
