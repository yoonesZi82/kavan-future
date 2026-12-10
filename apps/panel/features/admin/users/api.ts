import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import { parseResponse } from "@/lib/api/schemas/parse"
import {
  dailySubscriptionsResponseSchema,
  roleUpdateResponseSchema,
  stats30CountSchema,
  stats30RevenueSchema,
  subscriptionsResponseSchema,
  unsubscribedResponseSchema,
} from "@/lib/api/schemas/admin"
import type { UserRole } from "@/lib/api/schemas/auth"

export async function getSubscriptions() {
  const { data } = await apiClient.get<unknown>(API.admin.subscriptions)
  return parseResponse(subscriptionsResponseSchema, data, "GET users/subscriptions")
}

export async function getUnsubscribed() {
  const { data } = await apiClient.get<unknown>(API.admin.unsubscribed)
  return parseResponse(unsubscribedResponseSchema, data, "GET users/unsubscribed")
}

export async function getSubscriptionsDaily() {
  const { data } = await apiClient.get<unknown>(API.admin.subscriptionsDaily)
  return parseResponse(
    dailySubscriptionsResponseSchema,
    data,
    "GET users/subscriptions/daily"
  )
}

export async function getStats30Count() {
  const { data } = await apiClient.get<unknown>(API.admin.stats30Count)
  return parseResponse(stats30CountSchema, data, "GET stats-30-days/count")
}

export async function getStats30Revenue() {
  const { data } = await apiClient.get<unknown>(API.admin.stats30Revenue)
  return parseResponse(stats30RevenueSchema, data, "GET stats-30-days/revenue")
}

export async function changeUserRole(username: string, role: UserRole) {
  const { data } = await apiClient.put<unknown>(API.admin.userRole(username), {
    role,
  })
  return parseResponse(roleUpdateResponseSchema, data, "PUT users/<username>/role")
}
