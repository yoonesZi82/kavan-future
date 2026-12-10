import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import { parseResponse } from "@/lib/api/schemas/parse"
import {
  paymentRequestResponseSchema,
  paymentVerifyResponseSchema,
  type PlanId,
} from "@/lib/api/schemas/payment"

export type { PlanId }

export async function requestPayment(plan_id: PlanId) {
  const { data } = await apiClient.post<unknown>(API.payment.request, {
    plan_id,
  })
  return parseResponse(paymentRequestResponseSchema, data, "POST payment/request")
}

/** Call exactly once, and only when the gateway returned Status=OK. */
export async function verifyPayment(params: {
  Authority: string
  Status: string
}) {
  const { data } = await apiClient.get<unknown>(API.payment.verify, { params })
  return parseResponse(paymentVerifyResponseSchema, data, "GET payment/verify")
}
