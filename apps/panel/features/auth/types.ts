export type SubscriptionTier = "free" | "premium" | "vip"

/**
 * `unknown` = not resolved (probe failed / not attempted), `loading` = probing.
 * UI must NOT show upsell copy for these two states.
 */
export type TierState = "unknown" | "loading" | SubscriptionTier

/** Contract roles (API-Contract.md §1). */
export type UserRole = "superadmin" | "admin" | "member" | "customer"

export type AuthUser = {
  id: string | number
  username: string
  firstName: string
  lastName: string
  role: UserRole | string
  /** Only present if the backend adds it to /auth/me/ (gap G1). */
  accountLevel?: number
  isAdmin: boolean
  raw: Record<string, unknown>
}

export type AuthStatus = "loading" | "authenticated" | "unauthenticated"
