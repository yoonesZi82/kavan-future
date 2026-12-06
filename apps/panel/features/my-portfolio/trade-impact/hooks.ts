"use client"

import { useQuery } from "@tanstack/react-query"
import { toApiError } from "@/lib/api/errors"
import { queryKeys } from "@/lib/api/query-keys"
import { getTradeImpact } from "./api"
import type { TradeImpactResponse } from "./types"

export function useTradeImpact(id: string | number | null | undefined) {
  const enabled = id != null && String(id).length > 0
  return useQuery({
    queryKey: queryKeys.portfolio.tradeImpact(id ?? "none"),
    queryFn: () => getTradeImpact(id!) as Promise<TradeImpactResponse>,
    enabled,
    retry: (count, error) => {
      if (toApiError(error).status === 404) return false
      return count < 2
    },
  })
}
