import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import { isApiError } from "@/lib/api/errors"
import type { AuthUser, SubscriptionTier } from "@/features/auth/types"

/** Long-lived: tier changes only on payment/login/logout (those invalidate). */
export const TIER_STALE_MS = 12 * 60 * 60 * 1000
export const TIER_GC_MS = 24 * 60 * 60 * 1000

export const TIER_RANK: Record<SubscriptionTier, number> = {
  free: 0,
  premium: 1,
  vip: 2,
}

/** account_level: 0 = free, >= 1 premium, >= 2 vip (API-Contract §1). */
export function tierFromAccountLevel(level: number): SubscriptionTier {
  if (level >= 2) return "vip"
  if (level >= 1) return "premium"
  return "free"
}

function statusOf(error: unknown): number {
  return isApiError(error) ? error.status : 0
}

/**
 * Probe a gated endpoint.
 *  - 2xx  -> true  (has access)
 *  - 403  -> false (authenticated but not subscribed)
 *  - 401  -> throws (auth problem; must NOT be cached as "free")
 *  - other (network / 5xx) -> throws (tier stays unknown)
 */
async function canAccess(path: string): Promise<boolean> {
  try {
    await apiClient.get(path)
    return true
  } catch (error) {
    if (statusOf(error) === 403) return false
    throw error
  }
}

/**
 * TODO(backend G1): `/auth/me/` has no `account_level`. Until the backend adds
 * it, probe the gated endpoints. This is the ONLY place that knows how.
 */
export async function resolveTier(
  user: Pick<AuthUser, "accountLevel">,
  probe: (path: string) => Promise<boolean> = canAccess
): Promise<SubscriptionTier> {
  if (typeof user.accountLevel === "number") {
    return tierFromAccountLevel(user.accountLevel)
  }
  if (await probe(API.payment.testVip)) return "vip"
  if (await probe(API.payment.testPremium)) return "premium"
  return "free"
}
