import {
  MIN_TRANSACTION_AMOUNT_TOMAN,
  TOMAN_HIGH_RATIO,
  TOMAN_LOW_RATIO,
  USD_AS_TOMAN_TOLERANCE,
  USD_HIGH_RATIO,
} from "./validation.config"

export type AssetCurrencyInput = "TOMAN" | "USD"

export type PriceValidationOk = { ok: true }
export type PriceValidationFail = {
  ok: false
  code:
    | "TOMAN_TOO_HIGH"
    | "TOMAN_TOO_LOW"
    | "USD_TOO_HIGH"
    | "USD_LOOKS_LIKE_TOMAN"
  message: string
  canSwitchToToman?: boolean
  ratio?: number
}

export type PriceValidationResult = PriceValidationOk | PriceValidationFail

export function validatePrice(input: {
  currency: AssetCurrencyInput
  enteredPrice: number
  marketPriceToman: number | null
  marketPriceUsd: number | null
  usdRate: number | null
}): PriceValidationResult {
  const { currency, enteredPrice } = input
  if (!(enteredPrice > 0) || Number.isNaN(enteredPrice)) {
    return {
      ok: false,
      code: "TOMAN_TOO_LOW",
      message: "قیمت وارد شده با قیمت بازار همخوانی ندارد. لطفا مقدار صحیح را وارد کنید.",
    }
  }

  if (currency === "TOMAN") {
    const market = input.marketPriceToman
    if (market == null || market <= 0) return { ok: true }
    const ratio = enteredPrice / market
    if (ratio > TOMAN_HIGH_RATIO) {
      const rounded = Math.round(ratio)
      return {
        ok: false,
        code: "TOMAN_TOO_HIGH",
        ratio: rounded,
        message: `قیمت وارد شده ${rounded}برابر بزرگتر است. آیا قیمت را به ریال وارد کرده‌اید؟ لطفا یک صفر کم کنید.`,
      }
    }
    if (ratio < TOMAN_LOW_RATIO) {
      return {
        ok: false,
        code: "TOMAN_TOO_LOW",
        message:
          "قیمت وارد شده با قیمت بازار همخوانی ندارد. لطفا مقدار صحیح را وارد کنید.",
      }
    }
    return { ok: true }
  }

  // USD
  const marketUsd = input.marketPriceUsd
  const usdRate = input.usdRate
  if (marketUsd != null && marketUsd > 0 && usdRate != null && usdRate > 0) {
    const expectedToman = marketUsd * usdRate
    const deviation = Math.abs(enteredPrice - expectedToman) / expectedToman
    if (deviation <= USD_AS_TOMAN_TOLERANCE) {
      return {
        ok: false,
        code: "USD_LOOKS_LIKE_TOMAN",
        canSwitchToToman: true,
        message:
          "قیمت وارد شده با قیمت دلاری بازار همخوانی ندارد. آیا مایلید قیمت را به تومان ثبت کنید؟",
      }
    }
  }

  if (marketUsd != null && marketUsd > 0) {
    const ratio = enteredPrice / marketUsd
    if (ratio > USD_HIGH_RATIO) {
      return {
        ok: false,
        code: "USD_TOO_HIGH",
        message:
          "قیمت وارد شده بسیار بیشتر از قیمت دلاری بازار است. لطفا مقدار را بررسی کنید.",
      }
    }
  }

  return { ok: true }
}

export const MIN_AMOUNT_MESSAGE =
  "حداقل مبلغ هر تراکنش ۱٬۰۰۰٬۰۰۰ تومان (۱ میلیون تومان) است."

/** Rejects any transaction whose total is below 1,000,000 Toman. */
export function validateMinAmount(
  amountToman: number | null | undefined
): CashValidationResult {
  if (amountToman == null || !Number.isFinite(amountToman)) return { ok: true }
  if (amountToman < MIN_TRANSACTION_AMOUNT_TOMAN) {
    return { ok: false, message: MIN_AMOUNT_MESSAGE }
  }
  return { ok: true }
}

export type CashValidationResult =
  | { ok: true }
  | { ok: false; message: string }

/**
 * Buy-only cash check. For USD assets, convert with displayed rate ONLY for this check.
 * Never send/display that converted number.
 */
export function validateCash(input: {
  transactionType: string
  currency: AssetCurrencyInput
  pricePerUnit: number
  quantity: number
  cashIrr: number | null
  usdRate: number | null
}): CashValidationResult {
  if (input.transactionType !== "buy") return { ok: true }
  if (input.cashIrr == null) return { ok: true }

  let costIrr = input.pricePerUnit * input.quantity
  if (input.currency === "USD") {
    if (input.usdRate == null || input.usdRate <= 0) return { ok: true }
    costIrr = input.pricePerUnit * input.quantity * input.usdRate
  }

  if (costIrr > input.cashIrr) {
    return { ok: false, message: "موجودی نقدی کافی نیست" }
  }
  return { ok: true }
}
