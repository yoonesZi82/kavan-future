import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"

/** Exact shape undocumented (G5). TODO(backend) */
export async function getTradeImpact(id: string | number) {
  const { data } = await apiClient.get<Record<string, unknown>>(
    API.portfolio.tradeImpact(id)
  )
  return data
}
