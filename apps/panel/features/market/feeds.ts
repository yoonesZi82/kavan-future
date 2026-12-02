/**
 * Public market feed registry. Field names per feed are undocumented.
 * TODO(backend): tighten types after inspect script.
 */
export const FEEDS = {
  btc: { path: "/btc/", label: "بیت‌کوین" },
  eth: { path: "/eth/", label: "اتریوم" },
  geram18: { path: "/geram18/", label: "گرم ۱۸" },
  geram18Ohlcv: { path: "/geram18_raw2/", label: "گرم ۱۸ OHLCV" },
  usdt: { path: "/usdt/", label: "تتر" },
  usdtOhlcv: { path: "/usdt_raw2/", label: "تتر OHLCV" },
  xauOnse: { path: "/xau-onse/", label: "انس طلا" },
  silverOnse: { path: "/silveronse/", label: "انس نقره" },
  imeSilver: { path: "/ime-silver/", label: "نقره بورس کالا" },
  imeSilverOhlcv: { path: "/imesilver-ohlcv/", label: "نقره OHLCV" },
} as const

export type FeedKey = keyof typeof FEEDS
