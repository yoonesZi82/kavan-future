import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import { parseResponse } from "@/lib/api/schemas/parse"
import { marketInputsSchema } from "@/lib/api/schemas/portfolio"
import type { MarketInputsResponse } from "./types"

export async function getMarketInputs(): Promise<MarketInputsResponse> {
  const { data } = await apiClient.get<unknown>(API.portfolio.marketInputs)
  return parseResponse(
    marketInputsSchema,
    data,
    "GET portfolio/market-inputs"
  ) as MarketInputsResponse
}
