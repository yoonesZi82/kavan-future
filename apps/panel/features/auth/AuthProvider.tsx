"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import { getMe, logoutSession, refreshSession } from "@/features/auth/api"
import { queryKeys } from "@/lib/api/query-keys"
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/api/token-store"
import { getLoginUrl } from "@/lib/env"
import type { AuthStatus, AuthUser, SubscriptionTier } from "@/features/auth/types"

type AuthContextValue = {
  user: AuthUser | null
  status: AuthStatus
  isAuthenticated: boolean
  setSessionFromAccess: (access: string) => Promise<void>
  logout: () => Promise<void>
  hasTier: (tier: "premium" | "vip") => boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const TIER_RANK: Record<SubscriptionTier, number> = {
  free: 0,
  premium: 1,
  vip: 2,
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>("loading")
  const bootstrapped = useRef(false)

  const loadMe = useCallback(async () => {
    const me = await getMe()
    setUser(me)
    setStatus("authenticated")
    queryClient.setQueryData(queryKeys.auth.me(), me)
  }, [queryClient])

  const setSessionFromAccess = useCallback(
    async (access: string) => {
      setAccessToken(access)
      await loadMe()
    },
    [loadMe]
  )

  const logout = useCallback(async () => {
    await logoutSession()
    clearAccessToken()
    setUser(null)
    setStatus("unauthenticated")
    queryClient.clear()
    if (typeof window !== "undefined") {
      window.location.assign(getLoginUrl())
    }
  }, [queryClient])

  const refreshUser = useCallback(async () => {
    if (!getAccessToken()) return
    await loadMe()
  }, [loadMe])

  useEffect(() => {
    if (bootstrapped.current) return
    bootstrapped.current = true

    let cancelled = false

    ;(async () => {
      try {
        let access = getAccessToken()
        if (!access) {
          const refreshed = await refreshSession()
          // Handoff from /auth/callback may set the token while refresh runs
          access = refreshed?.access ?? getAccessToken()
          if (refreshed?.access) setAccessToken(refreshed.access)
        }
        access = access ?? getAccessToken()
        if (!access) {
          if (!cancelled && !getAccessToken()) {
            setUser(null)
            setStatus("unauthenticated")
          }
          return
        }
        await loadMe()
      } catch {
        // Do not wipe a token that /auth/callback just established
        if (getAccessToken()) return
        clearAccessToken()
        if (!cancelled) {
          setUser(null)
          setStatus("unauthenticated")
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [loadMe])

  const hasTier = useCallback(
    (tier: "premium" | "vip") => {
      if (!user) return false
      return TIER_RANK[user.tier] >= TIER_RANK[tier]
    },
    [user]
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated",
      setSessionFromAccess,
      logout,
      hasTier,
      refreshUser,
    }),
    [user, status, setSessionFromAccess, logout, hasTier, refreshUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return ctx
}
