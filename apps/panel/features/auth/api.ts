import { apiClient, sessionClient } from "@/lib/api/client"
import { parseMeResponse } from "@/features/auth/parse-me"
import type { AuthUser } from "@/features/auth/types"

export async function loginWithSession(input: {
  email: string
  password: string
}): Promise<{ access: string }> {
  const { data } = await sessionClient.post<{ access: string }>(
    "/api/auth/session/login",
    input
  )
  return data
}

export async function registerWithSession(input: {
  email: string
  password: string
  name?: string
  username?: string
}): Promise<{ access?: string; created?: boolean }> {
  const { data } = await sessionClient.post<{
    access?: string
    created?: boolean
  }>("/api/auth/session/register", input)
  return data
}

export async function refreshSession(): Promise<{ access: string } | null> {
  try {
    const { data } = await sessionClient.post<{ access: string }>(
      "/api/auth/session/refresh",
      {}
    )
    return data?.access ? data : null
  } catch {
    return null
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await sessionClient.post("/api/auth/session/logout", {})
  } catch {
    // Always succeed locally
  }
}

export async function getMe(): Promise<AuthUser> {
  const { data } = await apiClient.get<unknown>("/auth/me/")
  return parseMeResponse(data)
}
