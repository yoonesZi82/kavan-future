import { apiClient } from "@/lib/api/client"

/** Exact shape undocumented. TODO(backend) */
export async function getTradeImpact(id: string | number) {
  const { data } = await apiClient.get<Record<string, unknown>>(
    `/portfolio/tradeimpact/${id}/`
  )
  return data
}
