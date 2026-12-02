/**
 * Holds portfolio_id from phase1. Never render in the UI.
 * TODO(backend): confirm param name/location for attaching portfolio_id.
 */

let portfolioId: string | number | null = null

export function getPortfolioId(): string | number | null {
  return portfolioId
}

export function setPortfolioId(id: string | number | null | undefined): void {
  portfolioId = id ?? null
}

export function clearPortfolioId(): void {
  portfolioId = null
}

/**
 * Attach portfolio_id for later API requests.
 * Isolated here so the undocumented param can be changed in one place.
 */
export function withPortfolioId<T extends Record<string, unknown>>(
  payload: T
): T & { portfolio_id?: string | number } {
  if (portfolioId === null || portfolioId === undefined) return payload
  // TODO(backend): may need header / query instead of body field
  return { ...payload, portfolio_id: portfolioId }
}

export function portfolioIdQuery(): Record<string, string | number> {
  if (portfolioId === null || portfolioId === undefined) return {}
  return { portfolio_id: portfolioId }
}
