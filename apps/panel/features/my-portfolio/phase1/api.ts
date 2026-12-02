import { apiClient } from "@/lib/api/client"
import type { Phase1Response } from "./types"

export async function getPortfolioPhase1(
  refresh = false
): Promise<Phase1Response> {
  const { data } = await apiClient.get<Phase1Response>("/portfolio/phase1/", {
    params: refresh ? { refresh: true } : undefined,
  })
  return data
}
