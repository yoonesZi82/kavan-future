/**
 * Access token lives in JS memory only.
 * Refresh tokens must NEVER be stored here or in any JS-accessible storage.
 */

let accessToken: string | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function setAccessToken(token: string | null): void {
  accessToken = token && token.trim() ? token : null
}

export function clearAccessToken(): void {
  accessToken = null
}
