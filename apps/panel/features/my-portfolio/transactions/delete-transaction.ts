import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"

/**
 * Delete a transaction: `DELETE /api/portfolio/trade-impact/<transaction_id>/`
 * (same URL as the PUT edit — endpoint not documented yet, see
 * docs/OPEN-QUESTIONS.md G4).
 */
export async function deleteTransaction(
  id: string | number
): Promise<unknown> {
  const { data } = await apiClient.delete(API.portfolio.tradeImpact(id))
  return data
}
