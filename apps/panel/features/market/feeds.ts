import { MARKET_PATHS } from "@/lib/api/endpoints"

/**
 * Public market feed registry (full-table / OHLCV models, API-Contract §5.5-5.9).
 * Full-table columns are UNKNOWN (G5) — run `scripts/inspect-feeds.ts`.
 * TODO(backend): tighten types after inspect script.
 */
export const FEEDS = {
  btc: { path: MARKET_PATHS.btc, label: "بیت‌کوین" },
  eth: { path: MARKET_PATHS.eth, label: "اتریوم" },
  geram18: { path: MARKET_PATHS.geram18, label: "گرم ۱۸" },
  geram18Ohlcv: { path: MARKET_PATHS.geram18Raw2, label: "گرم ۱۸ OHLCV" },
  usdt: { path: MARKET_PATHS.usdt, label: "تتر" },
  usdtOhlcv: { path: MARKET_PATHS.usdtRaw2, label: "تتر OHLCV" },
  xauOnse: { path: MARKET_PATHS.xauOnse, label: "انس طلا" },
  silverOnse: { path: MARKET_PATHS.silverOnse, label: "انس نقره" },
  imeSilver: { path: MARKET_PATHS.imeSilver, label: "نقره بورس کالا" },
  imeSilverOhlcv: { path: MARKET_PATHS.imeSilverOhlcv, label: "نقره OHLCV" },
} as const

export type FeedKey = keyof typeof FEEDS
