import type { AuthUser } from "@/features/auth/types"

const ROLE_LABEL: Record<string, string> = {
  superadmin: "سوپرادمین",
  admin: "ادمین",
  member: "عضو",
  customer: "مشتری",
}

/** `علی رضایی` — falls back to username when names are empty. */
export function getUserDisplayName(user: AuthUser): string {
  const full = `${user.firstName} ${user.lastName}`.trim()
  return full || user.username || "کاربر"
}

/** Two-letter avatar initials from first/last name (or username). */
export function getUserInitials(user: AuthUser): string {
  const first = user.firstName.charAt(0)
  const last = user.lastName.charAt(0)
  if (first && last) return `${first}\u200c${last}`
  if (first) return first
  const fromUsername = user.username.replace(/@.*/, "").slice(0, 2)
  return fromUsername || "؟"
}

export function getUserRoleLabel(user: AuthUser): string {
  return ROLE_LABEL[user.role] ?? user.role
}
