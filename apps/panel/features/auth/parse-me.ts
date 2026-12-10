import type { AuthUser } from "@/features/auth/types"

export function isAdminRole(role: unknown): boolean {
  return role === "admin" || role === "superadmin"
}

/**
 * Contract §3: `/auth/me/` → `{ id, username, role }`.
 * `account_level` is NOT returned today (gap G1); read it if it ever appears.
 */
export function parseMeResponse(data: unknown): AuthUser {
  const record =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {}

  const role = typeof record.role === "string" ? record.role : "member"
  const accountLevel =
    typeof record.account_level === "number" ? record.account_level : undefined

  return {
    id: (record.id as string | number | undefined) ?? "",
    username: typeof record.username === "string" ? record.username : "",
    role,
    accountLevel,
    isAdmin: isAdminRole(role),
    raw: record,
  }
}
