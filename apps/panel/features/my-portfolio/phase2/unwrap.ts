import type { Phase2Data, Phase2Response } from "./types"

export function unwrapPhase2(response: Phase2Response | undefined): {
  lastSyncedAt?: string
  data: Phase2Data
} {
  if (!response) return { data: {} }
  const nested = response.data
  if (nested && typeof nested === "object") {
    return {
      lastSyncedAt:
        typeof response.last_synced_at === "string"
          ? response.last_synced_at
          : undefined,
      data: nested as Phase2Data,
    }
  }
  return {
    lastSyncedAt:
      typeof response.last_synced_at === "string"
        ? response.last_synced_at
        : undefined,
    data: response as Phase2Data,
  }
}
