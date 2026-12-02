/**
 * TODO(backend): confirm exact request/response field names with Django.
 * Central map so renaming is one-line.
 */
export const AUTH_FIELD_MAP = {
  login: {
    // Prefer email; also accept username if backend uses it
    identity: "email",
    password: "password",
  },
  register: {
    email: "email",
    username: "username",
    password: "password",
    name: "name",
  },
  tokens: {
    access: "access",
    refresh: "refresh",
  },
  me: {
    // Nested path guesses — narrow after inspecting /auth/me/
    tierCandidates: [
      "subscription_tier",
      "tier",
      "subscription.tier",
      "profile.subscription_tier",
      "plan",
    ] as const,
    adminCandidates: [
      "is_admin",
      "is_staff",
      "role",
      "profile.role",
    ] as const,
  },
} as const
