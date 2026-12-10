"use client"

import { useQuery } from "@tanstack/react-query"
import { isApiError } from "@/lib/api/errors"
import { queryKeys } from "@/lib/api/query-keys"
import {
  resolveTier,
  TIER_GC_MS,
  TIER_STALE_MS,
  tierFromAccountLevel,
} from "@/features/auth/tier"
import type { AuthUser, TierState } from "@/features/auth/types"

/**
 * Resolves the subscription tier for the signed-in user.
 * - no user / unresolved  -> "unknown"
 * - probing               -> "loading"
 * - known                 -> "free" | "premium" | "vip"
 * Cached for hours (no re-probe per navigation); invalidated on
 * login/logout/payment via `queryKeys.auth.tierAll()`.
 */
export function useTierQuery(user: AuthUser | null): TierState {
  const knownLevel = user?.accountLevel
  const query = useQuery({
    queryKey: queryKeys.auth.tier(user?.id ?? "anonymous"),
    enabled: !!user && typeof knownLevel !== "number",
    staleTime: TIER_STALE_MS,
    gcTime: TIER_GC_MS,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: (count, error) => {
      // 401/403/other 4xx are definitive for this session; only retry network/5xx.
      if (isApiError(error) && error.status >= 400 && error.status < 500) {
        return false
      }
      return count < 2
    },
    queryFn: () => resolveTier({ accountLevel: undefined }),
  })

  if (!user) return "unknown"
  if (typeof knownLevel === "number") return tierFromAccountLevel(knownLevel)
  if (query.isPending) return query.fetchStatus === "idle" ? "unknown" : "loading"
  if (query.isError) return "unknown" // never default to "free" on errors
  return query.data ?? "unknown"
}
