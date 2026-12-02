import { apiClient } from "@/lib/api/client"

export type Phase3Params = {
  period?: string
  comparison_asset?: string
}

export async function getPortfolioPhase3(params: Phase3Params = {}) {
  const { data } = await apiClient.get<Record<string, unknown>>(
    "/portfolio/phase3/",
    { params }
  )
  return data
}
