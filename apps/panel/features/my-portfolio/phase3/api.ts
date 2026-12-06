import { apiClient } from "@/lib/api/client"
import type { Phase3Response } from "./types"

export type Phase3Params = {
  period?: string
  comparison_asset?: string
}

export async function getPortfolioPhase3(
  params: Phase3Params = {}
): Promise<Phase3Response> {
  const { data } = await apiClient.get<Phase3Response>("/portfolio/phase3/", {
    params,
  })
  return data
}
