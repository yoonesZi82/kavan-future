import { apiClient, sessionClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import { SESSION_API } from "@/lib/api/session-endpoints"
import { parseResponse } from "@/lib/api/schemas/parse"
import {
  authUserSchema,
  messageResponseSchema,
  type UpdateMeInput,
} from "@/lib/api/schemas/auth"
import { getAccessToken } from "@/lib/api/token-store"
import { parseMeResponse } from "@/features/auth/parse-me"
import type { AuthUser } from "@/features/auth/types"

/** Contract §3: request body is `{ username, password }`. */
export async function loginWithSession(input: {
  username: string
  password: string
}): Promise<{ access: string; user?: { id: number | string; username: string; role: string } }> {
  const { data } = await sessionClient.post<{
    access: string
    user?: { id: number | string; username: string; role: string }
  }>(SESSION_API.login, input)
  return data
}

/** Register does NOT return tokens — call loginWithSession afterwards. */
export async function registerWithSession(input: {
  username: string
  password: string
}): Promise<{ id?: number | string; username?: string; role?: string }> {
  const { data } = await sessionClient.post<{
    id?: number | string
    username?: string
    role?: string
  }>(SESSION_API.register, input)
  return data
}

export async function refreshSession(): Promise<{ access: string } | null> {
  try {
    const { data } = await sessionClient.post<{ access: string }>(
      SESSION_API.refresh,
      {}
    )
    return data?.access ? data : null
  } catch {
    return null
  }
}

/**
 * POST /api/auth/logout/ is Bearer-protected. `sessionClient` has no auth
 * interceptor, so forward the access token to the BFF explicitly (the route
 * passes the `Authorization` header on to Django).
 */
export async function logoutSession(): Promise<void> {
  try {
    const access = getAccessToken()
    await sessionClient.post(
      SESSION_API.logout,
      {},
      access ? { headers: { Authorization: `Bearer ${access}` } } : undefined
    )
  } catch {
    // Always succeed locally
  }
}

export async function getMe(): Promise<AuthUser> {
  const { data } = await apiClient.get<unknown>(API.auth.me)
  parseResponse(authUserSchema, data, "GET auth/me")
  return parseMeResponse(data)
}

/** PUT /api/auth/me/ — both fields optional. */
export async function updateMe(input: UpdateMeInput): Promise<string> {
  const { data } = await apiClient.put<unknown>(API.auth.me, input)
  return parseResponse(messageResponseSchema, data, "PUT auth/me").message
}

/** DELETE /api/auth/me/ — permanent; caller must confirm first. */
export async function deleteMe(): Promise<string> {
  const { data } = await apiClient.delete<unknown>(API.auth.me)
  return parseResponse(messageResponseSchema, data, "DELETE auth/me").message
}
