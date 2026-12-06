import type { Phase4Data, Phase4Response } from "./types"

export function unwrapPhase4(response: Phase4Response | undefined): {
  lastSyncedAt?: string
  data: Phase4Data
} {
  if (!response) return { data: {} }
  const nested = response.data
  if (nested && typeof nested === "object") {
    return {
      lastSyncedAt:
        typeof response.last_synced_at === "string"
          ? response.last_synced_at
          : undefined,
      data: nested as Phase4Data,
    }
  }
  return {
    lastSyncedAt:
      typeof response.last_synced_at === "string"
        ? response.last_synced_at
        : undefined,
    data: response as Phase4Data,
  }
}
