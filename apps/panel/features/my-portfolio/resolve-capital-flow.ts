/**
 * Pick capital flow field by display currency.
 * Toman -> capital_flow_irr; USD -> capital_flow_usd.
 */
export type CapitalFlowSnapshot = {
  capital_flow_irr?: number | null
  capital_flow_usd?: number | null
}

export function resolveCapitalFlow(
  snapshot: CapitalFlowSnapshot | null | undefined,
  currency: "USD" | "IRR"
): number | null {
  if (!snapshot) return null
  const value =
    currency === "IRR" ? snapshot.capital_flow_irr : snapshot.capital_flow_usd
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null
  }
  return Number(value)
}
