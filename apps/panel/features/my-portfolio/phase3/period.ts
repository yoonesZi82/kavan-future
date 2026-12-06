/** Phase3 allowed periods (API). Unsupported shared URL periods map to ALL. */
export const PHASE3_PERIODS = [
  "1W",
  "1M",
  "3M",
  "6M",
  "1Y",
  "YTD",
  "ALL",
] as const

export type Phase3Period = (typeof PHASE3_PERIODS)[number]

const SET = new Set<string>(PHASE3_PERIODS)

export function toPhase3Period(period: string | undefined | null): Phase3Period {
  if (period && SET.has(period)) return period as Phase3Period
  return "ALL"
}
