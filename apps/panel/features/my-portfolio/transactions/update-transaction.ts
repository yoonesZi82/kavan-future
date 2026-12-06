import { apiClient } from "@/lib/api/client"
import type { TransactionPayload } from "./build-transaction-payload"

/**
 * TODO(backend): UPDATE endpoint/method/body are undocumented.
 * Isolated here so callers do not invent shapes.
 */
export async function updateTransaction(
  id: string | number,
  payload: TransactionPayload
): Promise<unknown> {
  // Placeholder path — confirm with backend before enabling Edit submit.
  const { data } = await apiClient.put(
    `/portfolio/transactions/${id}/`,
    payload
  )
  return data
}
