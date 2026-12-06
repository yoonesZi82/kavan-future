import type { Phase3Data, Phase3Response } from "./types"

export function unwrapPhase3(response: Phase3Response | undefined): {
  lastSyncedAt?: string
  data: Phase3Data
} {
  if (!response) return { data: {} }
  const nested = response.data
  if (nested && typeof nested === "object") {
    return {
      lastSyncedAt:
        typeof response.last_synced_at === "string"
          ? response.last_synced_at
          : undefined,
      data: nested as Phase3Data,
    }
  }
  return {
    lastSyncedAt:
      typeof response.last_synced_at === "string"
        ? response.last_synced_at
        : undefined,
    data: response as Phase3Data,
  }
}
