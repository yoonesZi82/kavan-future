import { apiClient } from "@/lib/api/client"
import type { Phase4Response } from "./types"

/** Auth requirement not stated in test output — assume Bearer. TODO(backend) */
export async function getPortfolioPhase4(): Promise<Phase4Response> {
  const { data } = await apiClient.get<Phase4Response>("/portfolio/phase4/")
  return data
}
