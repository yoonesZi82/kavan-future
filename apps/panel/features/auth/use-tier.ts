"use client"

import { useAuth } from "@/features/auth/AuthProvider"
import type { TierState } from "@/features/auth/types"

/**
 * Subscription tier of the current user.
 * TODO(backend G1): becomes a plain read of `account_level` once `/auth/me/`
 * returns it; until then it is resolved (and cached) by a gated-endpoint probe.
 */
export function useTier(): {
  tier: TierState
  /** true only while the tier is definitively known. */
  isResolved: boolean
  hasTier: (tier: "premium" | "vip") => boolean
} {
  const { tier, hasTier } = useAuth()
  return {
    tier,
    isResolved: tier !== "unknown" && tier !== "loading",
    hasTier,
  }
}
