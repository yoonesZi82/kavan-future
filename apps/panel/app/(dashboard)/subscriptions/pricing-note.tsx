"use client"

/**
 * Plan prices are not in the API — placeholders only.
 * TODO(backend): expose prices from /pricing or CMS.
 */
export const PLACEHOLDER_PLANS = [
  {
    id: "premium_1_month" as const,
    title: "پریمیوم ۱ ماهه",
    priceLabel: "— تومان",
  },
  {
    id: "premium_6_months" as const,
    title: "پریمیوم ۶ ماهه",
    priceLabel: "— تومان",
  },
]
