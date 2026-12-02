import { apiClient } from "@/lib/api/client"
import type { MarketInputsResponse } from "./types"

export async function getMarketInputs(): Promise<MarketInputsResponse> {
  const { data } = await apiClient.get<MarketInputsResponse>(
    "/portfolio/marketinputs/"
  )
  return data
}
