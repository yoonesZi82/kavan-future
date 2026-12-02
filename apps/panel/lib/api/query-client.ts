import {
  QueryClient,
  QueryCache,
  MutationCache,
  type QueryClientConfig,
} from "@tanstack/react-query"
import { isApiError } from "@/lib/api/errors"

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) return false
  if (isApiError(error) && error.status >= 400 && error.status < 500) {
    return false
  }
  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    typeof (error as { status: unknown }).status === "number"
  ) {
    const status = (error as { status: number }).status
    if (status >= 400 && status < 500) return false
  }
  return true
}

export function createQueryClient(
  overrides?: QueryClientConfig
): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache(),
    mutationCache: new MutationCache(),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
    ...overrides,
  })
}
