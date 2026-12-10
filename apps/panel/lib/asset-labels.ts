export type AssetUnit = "گرم" | "عدد" | "سهم" | ""

type AssetMeta = {
  label: string
  unit: AssetUnit
}

/**
 * ONE alias map for LABEL lookup.
 * Gold 18K appears as `GERAM18` (contract, transactions), `XAU_18K` (older txn
 * form) and `K18_XAU` (older holdings). TODO(backend G2): confirm canonical.
 *
 * NEVER use these helpers to build an API payload: the symbol sent to the API
 * must come from the keys of market-inputs (`current_prices` / `asset_currencies`).
 */
const ASSET_MAP: Record<string, AssetMeta> = {
  GERAM18: { label: "طلا ۱۸ عیار", unit: "گرم" },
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

const GOLD_18K_ALIASES = new Set(["GERAM18", "XAU_18K", "K18_XAU"])

/**
 * LABEL lookup only: collapses the gold-18K aliases to `GERAM18` so grouping /
 * display code can compare them. Do NOT send its result to the API.
 */
export function normalizeGoldSymbol(symbol: string): string {
  return GOLD_18K_ALIASES.has(symbol) ? "GERAM18" : symbol
}
