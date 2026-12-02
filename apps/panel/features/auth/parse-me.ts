import { AUTH_FIELD_MAP } from "@/lib/auth/auth-fields"
import type { AuthUser, SubscriptionTier } from "@/features/auth/types"

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split(".")
  let cur: unknown = obj
  for (const part of parts) {
    if (!cur || typeof cur !== "object") return undefined
    cur = (cur as Record<string, unknown>)[part]
  }
  return cur
}

function normalizeTier(value: unknown): SubscriptionTier {
  if (typeof value !== "string") return "free"
  const v = value.toLowerCase()
  if (v.includes("vip")) return "vip"
  if (v.includes("premium") || v.includes("pro")) return "premium"
  return "free"
}

function normalizeAdmin(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (typeof value === "string") {
    const v = value.toLowerCase()
    return v === "admin" || v === "superadmin" || v === "staff" || v === "true"
  }
  return false
}

export function parseMeResponse(data: unknown): AuthUser {
  const record =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {}

  let tier: SubscriptionTier = "free"
  for (const path of AUTH_FIELD_MAP.me.tierCandidates) {
    const value = getByPath(record, path)
    if (value !== undefined && value !== null) {
      tier = normalizeTier(value)
      break
    }
  }

  let isAdmin = false
  for (const path of AUTH_FIELD_MAP.me.adminCandidates) {
    const value = getByPath(record, path)
    if (value !== undefined && value !== null) {
      isAdmin = normalizeAdmin(value)
      if (isAdmin) break
    }
  }

  return {
    id: (record.id as string | number | undefined) ?? undefined,
    email: typeof record.email === "string" ? record.email : undefined,
    username:
      typeof record.username === "string" ? record.username : undefined,
    name:
      typeof record.name === "string"
        ? record.name
        : typeof record.full_name === "string"
          ? record.full_name
          : undefined,
    tier,
    isAdmin,
    raw: record,
  }
}
