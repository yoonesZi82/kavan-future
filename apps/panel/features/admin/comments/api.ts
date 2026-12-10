import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import { parseResponse } from "@/lib/api/schemas/parse"
import {
  adminCommentCreatedSchema,
  adminCommentsSchema,
} from "@/lib/api/schemas/admin"

export async function getAdminComments() {
  const { data } = await apiClient.get<unknown>(API.admin.comments)
  return parseResponse(adminCommentsSchema, data, "GET admin/comments")
}

export async function createAdminComment(text: string) {
  const { data } = await apiClient.post<unknown>(API.admin.comments, { text })
  return parseResponse(adminCommentCreatedSchema, data, "POST admin/comments")
}
