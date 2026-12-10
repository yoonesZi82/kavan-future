import { apiClient } from "@/lib/api/client"
import { API } from "@/lib/api/endpoints"
import { parseResponse } from "@/lib/api/schemas/parse"
import {
  createTransactionResponseSchema,
  transactionsListSchema,
} from "@/lib/api/schemas/portfolio"
import type {
  CreateTransactionBody,
  CreateTransactionResponse,
  TransactionsResponse,
} from "./types"

export async function getTransactions(): Promise<TransactionsResponse> {
  const { data } = await apiClient.get<unknown>(API.portfolio.transactions)
  return parseResponse(
    transactionsListSchema,
    data,
    "GET portfolio/transactions"
  ) as TransactionsResponse
}

/**
 * Body comes from `buildTransactionPayload` unchanged. `portfolio_id` is NOT
 * added: the contract body does not list it (see OPEN-QUESTIONS).
 */
export async function createTransaction(
  body: CreateTransactionBody
): Promise<CreateTransactionResponse> {
  const { data } = await apiClient.post<unknown>(
    API.portfolio.transactions,
    body
  )
  return parseResponse(
    createTransactionResponseSchema,
    data,
    "POST portfolio/transactions"
  ) as CreateTransactionResponse
}
