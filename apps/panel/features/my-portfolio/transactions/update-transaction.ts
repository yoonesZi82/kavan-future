import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import type { TransactionPayload } from "./build-transaction-payload"

/**
 * TODO(backend G4): edit/delete transaction endpoints are NOT in the contract.
 * The path below is a placeholder (`<transactions>/<id>/`) and may 404/405.
 * Isolated here so callers never invent shapes; see docs/OPEN-QUESTIONS.md.
 */
export async function updateTransaction(
  id: string | number,
  payload: TransactionPayload
): Promise<unknown> {
  const { data } = await apiClient.put(
    `${API.portfolio.transactions}${id}/`,
    payload
  )
  return data
}
