/**
 * Wire field names confirmed by API-Contract.md §3.
 *  - register/login request: `{ username, password }`
 *  - login response: `{ refresh, access, user: { id, username, role } }`
 *  - refresh response: `{ access }` only (no rotation)
 */
export const AUTH_FIELD_MAP = {
  credentials: {
    username: "username",
    password: "password",
  },
  tokens: {
    access: "access",
    refresh: "refresh",
  },
} as const
