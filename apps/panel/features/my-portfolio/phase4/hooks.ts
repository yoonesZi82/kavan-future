"use client"

import { useQuery } from "@tanstack/react-query"
import { queryKeys } from "@/lib/api/query-keys"
import { getPortfolioPhase4 } from "./api"

export function usePortfolioPhase4() {
  return useQuery({
    queryKey: queryKeys.portfolio.phase4(),
    queryFn: getPortfolioPhase4,
  })
}
