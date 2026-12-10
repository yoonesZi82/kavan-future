import { z } from "zod"

export const planIdSchema = z.enum(["premium_1_month", "premium_6_months"])
export type PlanId = z.infer<typeof planIdSchema>

export const paymentRequestResponseSchema = z.looseObject({
  payment_url: z.string(),
  authority: z.string(),
  invoice_id: z.union([z.number(), z.string()]),
})

export const paymentVerifyResponseSchema = z.looseObject({
  message: z.string(),
  ref_id: z.union([z.number(), z.string()]).optional(),
  amount: z.number().optional(),
})

export const testPremiumResponseSchema = z.looseObject({
  asset: z.string(),
  signal: z.string(),
  entry_price: z.number(),
  stop_loss: z.number(),
})

export const testVipResponseSchema = z.looseObject({
  trend: z.string(),
  whale_activity: z.string(),
})
