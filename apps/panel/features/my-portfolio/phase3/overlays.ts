import type { TwrAnalysis, TwrSwing } from "./types"

export type TwrOverlayLevels = {
  staticSupport?: number
  staticResistance?: number
  /** Drawn as dashed horizontal until diagonal geometry is documented. TODO(backend) */
  dynamicSupport?: number
  dynamicResistance?: number
}

export type TwrOverlaySwing = {
  date: string
  twr: number
}

export type TwrOverlays = {
  levels: TwrOverlayLevels
  swings: TwrOverlaySwing[]
}

function asFinite(n: unknown): number | undefined {
  if (typeof n === "number" && Number.isFinite(n)) return n
  return undefined
}

export function normalizeTwrOverlays(
  analysis: TwrAnalysis | undefined
): TwrOverlays | undefined {
  if (!analysis || analysis.insufficient_data) return undefined
  const levelsRaw = analysis.current_levels
  const levels: TwrOverlayLevels = {
    staticSupport: asFinite(levelsRaw?.static_support),
    staticResistance: asFinite(levelsRaw?.static_resistance),
    dynamicSupport: asFinite(levelsRaw?.dynamic_support_value),
    dynamicResistance: asFinite(levelsRaw?.dynamic_resistance_value),
  }

  const swings: TwrOverlaySwing[] = (analysis.swings ?? [])
    .map((s: TwrSwing) => {
      const date = typeof s.date === "string" ? s.date : ""
      const twr = asFinite(s.twr_percent) ?? asFinite(s.value)
      if (!date || twr == null) return null
      return { date, twr }
    })
    .filter((x): x is TwrOverlaySwing => x != null)

  const hasLevel = Object.values(levels).some((v) => v != null)
  if (!hasLevel && swings.length === 0) return undefined
  return { levels, swings }
}
