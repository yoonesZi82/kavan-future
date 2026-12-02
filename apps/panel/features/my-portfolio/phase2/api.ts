import { apiClient } from "@/lib/api/client"

export type Phase2Params = {
  period?: string
  currency?: "USD" | "IRR"
  start_date?: string
  end_date?: string
  transaction_id?: number
  refresh?: boolean
}

/** Response shape partially undocumented — keep loose. TODO(backend) */
export async function getPortfolioPhase2(params: Phase2Params = {}) {
  const { data } = await apiClient.get<Record<string, unknown>>(
    "/portfolio/phase2/",
    { params }
  )
  return data
}
