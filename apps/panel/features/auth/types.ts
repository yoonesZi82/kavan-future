export type SubscriptionTier = "free" | "premium" | "vip"

export type AuthUser = {
  id?: string | number
  email?: string
  username?: string
  name?: string
  tier: SubscriptionTier
  isAdmin: boolean
  raw: Record<string, unknown>
}

export type AuthStatus = "loading" | "authenticated" | "unauthenticated"
