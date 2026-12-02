export type AssetUnit = "گرم" | "عدد" | "سهم" | ""

type AssetMeta = {
  label: string
  unit: AssetUnit
}

/**
 * Support BOTH holdings symbol (K18_XAU) and transaction form symbol (XAU_18K).
 * TODO(backend): confirm canonical symbol list + units.
 */
const ASSET_MAP: Record<string, AssetMeta> = {
  K18_XAU: { label: "طلا ۱۸ عیار", unit: "گرم" },
  XAU_18K: { label: "طلا ۱۸ عیار", unit: "گرم" },
  XAU: { label: "انس طلا", unit: "انس" as AssetUnit },
  BTC: { label: "بیت‌کوین", unit: "عدد" },
  ETH: { label: "اتریوم", unit: "عدد" },
  USDT: { label: "تتر", unit: "عدد" },
  USD: { label: "دلار", unit: "عدد" },
}

export function getAssetLabel(symbol: string | null | undefined): string {
  if (!symbol) return "—"
  return ASSET_MAP[symbol]?.label ?? symbol
}

export function getAssetUnit(symbol: string | null | undefined): AssetUnit {
  if (!symbol) return ""
  return ASSET_MAP[symbol]?.unit ?? ""
}

export function normalizeGoldSymbol(symbol: string): string {
  if (symbol === "K18_XAU" || symbol === "XAU_18K") return "XAU_18K"
  return symbol
}
