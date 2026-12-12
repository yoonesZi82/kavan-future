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
import { parseMeResponse } from "@/features/auth/parse-me"
import { TIER_RANK } from "@/features/auth/tier"
import { useTierQuery } from "@/features/auth/tier-query"
import { queryKeys } from "@/lib/api/query-keys"
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/api/token-store"
import { getLoginUrl } from "@/lib/env"
import type { AuthStatus, AuthUser, TierState } from "@/features/auth/types"

type AuthContextValue = {
  user: AuthUser | null
  status: AuthStatus
  isAuthenticated: boolean
  /** Subscription tier; `unknown`/`loading` must not trigger upsell UI. */
  tier: TierState
  setSessionFromAccess: (
    access: string,
    knownUser?: { id: number | string; username: string; role: string }
  ) => Promise<void>
  logout: () => Promise<void>
  /** Clears local session state WITHOUT calling the backend (after DELETE /me). */
  clearLocalSession: () => void
  /** false while tier is unknown/loading. */
  hasTier: (tier: "premium" | "vip") => boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>("loading")
  const bootstrapped = useRef(false)
  const tier = useTierQuery(user)

  const loadMe = useCallback(async () => {
    const me = await getMe()
    setUser(me)
    setStatus("authenticated")
    queryClient.setQueryData(queryKeys.auth.me(), me)
  }, [queryClient])

  const setSessionFromAccess = useCallback(
    async (
      access: string,
      knownUser?: { id: number | string; username: string; role: string }
    ) => {
      setAccessToken(access)
      // New login: any cached tier belongs to a previous session.
      queryClient.removeQueries({ queryKey: queryKeys.auth.tierAll() })
      if (knownUser) {
        const me = parseMeResponse(knownUser)
        setUser(me)
        setStatus("authenticated")
        queryClient.setQueryData(queryKeys.auth.me(), me)
        return
      }
      await loadMe()
    },
    [loadMe, queryClient]
  )

  const clearLocalSession = useCallback(() => {
    clearAccessToken()
    setUser(null)
    setStatus("unauthenticated")
    queryClient.clear()
  }, [queryClient])

  const logout = useCallback(async () => {
    await logoutSession()
    clearLocalSession()
    if (typeof window !== "undefined") {
      window.location.assign(getLoginUrl())
    }
  }, [clearLocalSession])

  const refreshUser = useCallback(async () => {
    if (!getAccessToken()) return
    // e.g. after a successful payment the tier may have changed.
    await queryClient.invalidateQueries({ queryKey: queryKeys.auth.tierAll() })
    await loadMe()
  }, [loadMe, queryClient])

  useEffect(() => {
    if (bootstrapped.current) return
    bootstrapped.current = true

    // NOTE: no `cancelled` flag on purpose. In React Strict Mode (dev) the
    // effect cleanup runs right after the first mount while `bootstrapped`
    // blocks the second run, so a cancelled flag would leave `status` stuck
    // on "loading" forever. Provider state updates after unmount are harmless.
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
          if (!getAccessToken()) {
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
        setUser(null)
        setStatus("unauthenticated")
      }
    })()
  }, [loadMe])

  const hasTier = useCallback(
    (required: "premium" | "vip") => {
      if (!user) return false
      if (tier === "unknown" || tier === "loading") return false
      return TIER_RANK[tier] >= TIER_RANK[required]
    },
    [user, tier]
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated",
      tier,
      setSessionFromAccess,
      logout,
      clearLocalSession,
      hasTier,
      refreshUser,
    }),
    [
      user,
      status,
      tier,
      setSessionFromAccess,
      logout,
      clearLocalSession,
      hasTier,
      refreshUser,
    ]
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
