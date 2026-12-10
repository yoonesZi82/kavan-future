import { API, MARKET_PATHS } from "@/lib/api/endpoints"

/**
 * Technical / swing layers (API-Contract §6).
 * Pipeline step shapes are UNKNOWN (G5). TODO(backend)
 */
export const TECHNICAL_LAYERS = {
  soying: { path: MARKET_PATHS.soying, label: "سوئینگ" },
  direction: { path: MARKET_PATHS.direction, label: "جهت" },
  intensity: { path: MARKET_PATHS.intensity, label: "شدت" },
  structure: { path: MARKET_PATHS.structure, label: "ساختار" },
  breakoutCrisis: { path: MARKET_PATHS.breakoutCrisis, label: "شکست/بحران" },
  crisisRisk: { path: MARKET_PATHS.crisisBreakoutRisk, label: "ریسک" },
  dailyAnalysis: { path: API.analysis.daily, label: "تحلیل روزانه" },
  swing2Geram18: { path: API.analysis.swing2Geram18, label: "سوئینگ ۲ گرم ۱۸" },
  dailyAnalysis2: { path: API.analysis.daily2, label: "تحلیل روزانه ۲" },
  swing3: { path: API.analysis.swing3, label: "سوئینگ ۳" },
  swing3Tether: { path: API.analysis.swing3Tether, label: "سوئینگ ۳ تتر" },
} as const
