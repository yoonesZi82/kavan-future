/**
 * Single source of truth for backend URLs (see .cursor/md/API-Contract.md §9).
 *
 * - Base URL (`NEXT_PUBLIC_API_BASE_URL`) is HOST ONLY, e.g. http://127.0.0.1:8000
 * - Every path below already starts with `/api/`.
 * - Never hardcode URL strings in components/hooks — import from here.
 */
export const API = {
  auth: {
    register: "/api/auth/register/",
    login: "/api/auth/login/",
    token: "/api/auth/token/",
    refresh: "/api/auth/refresh/", // alias: /api/auth/token/refresh/
    logout: "/api/auth/logout/",
    me: "/api/auth/me/", // GET | PUT | DELETE
  },
  payment: {
    request: "/api/payment/request/",
    verify: "/api/payment/verify/", // ?Authority=&Status=
    testPremium: "/api/test-premium/",
    testVip: "/api/test-vip/",
  },
  market: {
    singleValue: [
      "gold-ruler",
      "price-changes-tala18",
      "gold-quote",
      "real-value-tala18",
      "real-value-gold24",
      "real-gold-bourse24",
      "gold18-bubble",
      "powers-gold",
      "gold18-efficiency",
      "tether-efficiency",
      "iransilver-ime-efficiency",
      "iransilver_bubble",
    ].map((s) => `/api/${s}/`),
    latest: {
      goldRuler: "/api/gold-ruler/latest/",
      priceChangesTala18: "/api/price-changes-tala18/latest/",
    },
    tala18Abshodeh: "/api/tala18-abshodeh-estjt/",
    ohl: ["/api/gold-ruler2/", "/api/gold-quote2/"],
    ohlc: [
      "/api/bitau/",
      "/api/xauxag/",
      "/api/biteth/",
      "/api/power-gold-iranbroker/",
      "/api/silver-base/",
    ],
    ohlcvRaw: ["/api/geram18_raw2/", "/api/usdt_raw2/", "/api/ime-silver-ohlcv/"],
    signalPowerGold: "/api/signal-power-gold/",
    silverShemshIme: "/api/silver-shemsh-ime/",
    fullTables: [
      "btc",
      "eth",
      "geram18",
      "usdt",
      "silver-onse",
      "xau-onse",
      "ime-silver",
    ].map((s) => `/api/${s}/`),
  },
  analysis: {
    daily: "/api/daily-analysis/",
    swing2Geram18: "/api/swing2/geram18/db/",
    daily2: "/api/daily-analysis2/",
    swing3: "/api/swing3/daily-analysis/",
    swing3Tether: "/api/swing3/tether/daily-analysis/",
    pipeline: [
      "soying",
      "direction",
      "intensity",
      "structure",
      "breakout-crisis",
      "crisis-breakout-risk",
    ].map((s) => `/api/${s}/`),
  },
  admin: {
    userRole: (username: string) =>
      `/api/users/${encodeURIComponent(username)}/role/`,
    subscriptions: "/api/users/subscriptions/",
    unsubscribed: "/api/users/unsubscribed/",
    subscriptionsDaily: "/api/users/subscriptions/daily/",
    stats30Count: "/api/users/subscriptions/stats-30-days/count/",
    stats30Revenue: "/api/users/subscriptions/stats-30-days/revenue/",
    comments: "/api/admin/comments/", // GET | POST
  },
  portfolio: {
    marketInputs: "/api/portfolio/market-inputs/",
    transactions: "/api/portfolio/transactions/", // GET | POST
    phase1: "/api/portfolio/phase1/",
    phase2: "/api/portfolio/phase2/",
    tradeImpact: (id: number | string) => `/api/portfolio/trade-impact/${id}/`,
    phase3: "/api/portfolio/phase3/",
    phase4: "/api/portfolio/phase4/",
  },
} as const

/**
 * Named handles for the market/analysis URLs above (same strings as `API`,
 * keyed so registries do not need raw literals).
 */
export const MARKET_PATHS = {
  goldRuler: "/api/gold-ruler/",
  goldRulerLatest: API.market.latest.goldRuler,
  goldRuler2: API.market.ohl[0]!,
  goldQuote: "/api/gold-quote/",
  goldQuote2: API.market.ohl[1]!,
  priceChangesTala18: "/api/price-changes-tala18/",
  priceChangesTala18Latest: API.market.latest.priceChangesTala18,
  realValueTala18: "/api/real-value-tala18/",
  realValueGold24: "/api/real-value-gold24/",
  realGoldBourse24: "/api/real-gold-bourse24/",
  gold18Bubble: "/api/gold18-bubble/",
  powersGold: "/api/powers-gold/",
  gold18Efficiency: "/api/gold18-efficiency/",
  tetherEfficiency: "/api/tether-efficiency/",
  iransilverImeEfficiency: "/api/iransilver-ime-efficiency/",
  iransilverBubble: "/api/iransilver_bubble/",
  tala18Abshodeh: API.market.tala18Abshodeh,
  bitau: API.market.ohlc[0]!,
  xauxag: API.market.ohlc[1]!,
  biteth: API.market.ohlc[2]!,
  powerGoldIranbroker: API.market.ohlc[3]!,
  silverBase: API.market.ohlc[4]!,
  geram18Raw2: API.market.ohlcvRaw[0]!,
  usdtRaw2: API.market.ohlcvRaw[1]!,
  imeSilverOhlcv: API.market.ohlcvRaw[2]!,
  signalPowerGold: API.market.signalPowerGold,
  silverShemshIme: API.market.silverShemshIme,
  btc: API.market.fullTables[0]!,
  eth: API.market.fullTables[1]!,
  geram18: API.market.fullTables[2]!,
  usdt: API.market.fullTables[3]!,
  silverOnse: API.market.fullTables[4]!,
  xauOnse: API.market.fullTables[5]!,
  imeSilver: API.market.fullTables[6]!,
  soying: API.analysis.pipeline[0]!,
  direction: API.analysis.pipeline[1]!,
  intensity: API.analysis.pipeline[2]!,
  structure: API.analysis.pipeline[3]!,
  breakoutCrisis: API.analysis.pipeline[4]!,
  crisisBreakoutRisk: API.analysis.pipeline[5]!,
} as const
