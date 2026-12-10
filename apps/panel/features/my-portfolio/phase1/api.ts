import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import type { Phase1Response } from "./types"

export async function getPortfolioPhase1(
  refresh = false
): Promise<Phase1Response> {
  const { data } = await apiClient.get<Phase1Response>(API.portfolio.phase1, {
    params: refresh ? { refresh: true } : undefined,
  })
  return data
}
