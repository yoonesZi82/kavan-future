import { z } from "zod"
import { roleSchema } from "./auth"

export const subscriptionEntrySchema = z.looseObject({
  username: z.string(),
  role: roleSchema.or(z.string()),
  last_purchased_amount: z.number().nullable().optional(),
  last_invoice_date: z.string().nullable().optional(),
  last_invoice_code: z.string().nullable().optional(),
})

export const subscriptionsResponseSchema = z.looseObject({
  premium_plan: z.array(subscriptionEntrySchema),
  vip_plan: z.array(subscriptionEntrySchema),
})
export type SubscriptionsResponse = z.infer<typeof subscriptionsResponseSchema>

export const unsubscribedResponseSchema = z.looseObject({
  unsubscribed_users: z.array(
    z.looseObject({ username: z.string(), role: roleSchema.or(z.string()) })
  ),
})

export const dailySubscriptionsResponseSchema = z.looseObject({
  date: z.string(),
  total_today: z.number(),
  daily_subscriptions: z.array(
    subscriptionEntrySchema.extend({ account_level: z.number().optional() })
  ),
})

export const stats30CountSchema = z.looseObject({
  period: z.string(),
  total_subscriptions: z.number(),
})
export const stats30RevenueSchema = z.looseObject({
  period: z.string(),
  total_earned: z.number(), // Toman
})

export const roleUpdateResponseSchema = z.looseObject({
  message: z.string(),
  username: z.string(),
  new_role: z.string(),
})

export const adminCommentSchema = z.looseObject({
  id: z.number(),
  author: z.string(),
  text: z.string(),
  created_at: z.string(),
})
export const adminCommentsSchema = z.looseObject({
  comments: z.array(adminCommentSchema),
})
export const adminCommentCreatedSchema = z.looseObject({
  message: z.string(),
  id: z.number(),
  text: z.string(),
  created_at: z.string(),
})
