export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
    tierAll: () => [...queryKeys.auth.all, "tier"] as const,
    tier: (userId: string | number) =>
      [...queryKeys.auth.all, "tier", userId] as const,
  },
  portfolio: {
    all: ["portfolio"] as const,
    phase1: () => [...queryKeys.portfolio.all, "phase1"] as const,
    phase2: (filters: Record<string, unknown>) =>
      [...queryKeys.portfolio.all, "phase2", filters] as const,
    phase3: (filters: Record<string, unknown>) =>
      [...queryKeys.portfolio.all, "phase3", filters] as const,
    phase4: () => [...queryKeys.portfolio.all, "phase4"] as const,
    transactions: () =>
      [...queryKeys.portfolio.all, "transactions"] as const,
    marketInputs: () =>
      [...queryKeys.portfolio.all, "market-inputs"] as const,
    tradeImpact: (id: string | number) =>
      [...queryKeys.portfolio.all, "trade-impact", id] as const,
  },
  marketPulse: {
    all: ["market-pulse"] as const,
    markets: () => [...queryKeys.marketPulse.all, "markets"] as const,
    marketFlow: () => [...queryKeys.marketPulse.all, "market-flow"] as const,
    alerts: () => [...queryKeys.marketPulse.all, "alerts"] as const,
    chart: (symbol: string, timeframe: string) =>
      [...queryKeys.marketPulse.all, "chart", symbol, timeframe] as const,
  },
}
