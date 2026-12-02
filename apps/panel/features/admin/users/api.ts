import { apiClient } from "@/lib/api/client"

/** Admin list shapes undocumented. TODO(backend) */
export async function getSubscriptions() {
  const { data } = await apiClient.get<Record<string, unknown>>(
    "/users/subscriptions/"
  )
  return data
}

export async function getUnsubscribed() {
  const { data } = await apiClient.get<Record<string, unknown>>(
    "/users/unsubscribed/"
  )
  return data
}

export async function changeUserRole(
  username: string,
  role: "superadmin" | "admin" | "member" | "customer"
) {
  const { data } = await apiClient.put<Record<string, unknown>>(
    `/users/${encodeURIComponent(username)}/role/`,
    { role }
  )
  return data
}
