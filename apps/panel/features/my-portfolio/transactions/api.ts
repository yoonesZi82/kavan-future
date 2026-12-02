import { apiClient } from "@/lib/api/client"
import { withPortfolioId } from "@/features/my-portfolio/portfolio-session"
import type {
  CreateTransactionBody,
  CreateTransactionResponse,
  TransactionsResponse,
} from "./types"

export async function getTransactions(): Promise<TransactionsResponse> {
  const { data } = await apiClient.get<TransactionsResponse>(
    "/portfolio/transactions/"
  )
  return data
}

export async function createTransaction(
  body: CreateTransactionBody
): Promise<CreateTransactionResponse> {
  const { data } = await apiClient.post<CreateTransactionResponse>(
    "/portfolio/transactions/",
    withPortfolioId({ ...body })
  )
  return data
}
