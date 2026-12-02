import { apiClient } from "@/lib/api/client"

export async function getAdminComments() {
  const { data } = await apiClient.get<unknown>("/admin/comments/")
  return data
}

export async function createAdminComment(text: string) {
  const { data } = await apiClient.post<unknown>("/admin/comments/", { text })
  return data
}
