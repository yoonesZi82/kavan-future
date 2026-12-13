import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import type { TransactionPayload } from "./build-transaction-payload"

/**
 * Edit a transaction: `PUT /api/portfolio/trade-impact/<transaction_id>/`
 * (backend contract — the same URL as the GET trade-impact read).
 */
export async function updateTransaction(
  id: string | number,
  payload: TransactionPayload
): Promise<unknown> {
  const { data } = await apiClient.put(API.portfolio.tradeImpact(id), payload)
  return data
}
