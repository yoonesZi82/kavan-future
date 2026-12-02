import { apiClient } from "@/lib/api/client"

export type PlanId = "premium_1_month" | "premium_6_months"

export async function requestPayment(plan_id: PlanId) {
  const { data } = await apiClient.post<{
    payment_url?: string
    authority?: string
    invoice_id?: string | number
  }>("/payment/request/", { plan_id })
  return data
}

export async function verifyPayment(params: {
  Authority: string
  Status: string
}) {
  const { data } = await apiClient.get<{
    message?: string
    ref_id?: string
    amount?: number
  }>("/payment/verify/", { params })
  return data
}
