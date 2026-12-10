import { MARKET_PATHS } from "@/lib/api/endpoints"

/**
 * Indicator endpoints (API-Contract §5.1-5.7). Shapes: see lib/api/schemas/market.ts.
 */
export const INDICATORS = {
  goldRuler: {
    path: MARKET_PATHS.goldRuler,
    latest: MARKET_PATHS.goldRulerLatest,
  },
  goldRuler2: { path: MARKET_PATHS.goldRuler2 }, // OHL, `close` missing (G7)
  goldQuote: { path: MARKET_PATHS.goldQuote },
  goldQuote2: { path: MARKET_PATHS.goldQuote2 }, // OHL, `close` missing (G7)
  priceChangesTala18: {
    path: MARKET_PATHS.priceChangesTala18,
    latest: MARKET_PATHS.priceChangesTala18Latest,
  },
  realValueTala18: { path: MARKET_PATHS.realValueTala18 },
  realValueGold24: { path: MARKET_PATHS.realValueGold24 },
  realGoldBourse24: { path: MARKET_PATHS.realGoldBourse24 },
  gold18Bubble: { path: MARKET_PATHS.gold18Bubble },
  iransilverBubble: { path: MARKET_PATHS.iransilverBubble },
  powersGold: { path: MARKET_PATHS.powersGold },
  gold18Efficiency: { path: MARKET_PATHS.gold18Efficiency },
  tetherEfficiency: { path: MARKET_PATHS.tetherEfficiency },
  iransilverImeEfficiency: { path: MARKET_PATHS.iransilverImeEfficiency },
  tala18Abshodeh: { path: MARKET_PATHS.tala18Abshodeh },
  signalPowerGold: { path: MARKET_PATHS.signalPowerGold },
  silverShemshIme: { path: MARKET_PATHS.silverShemshIme },
  bitau: { path: MARKET_PATHS.bitau },
  xauxag: { path: MARKET_PATHS.xauxag },
  biteth: { path: MARKET_PATHS.biteth },
  powerGoldIranbroker: { path: MARKET_PATHS.powerGoldIranbroker },
  silverBase: { path: MARKET_PATHS.silverBase },
} as const
