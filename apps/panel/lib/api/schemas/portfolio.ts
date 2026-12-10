import { z } from "zod"

export const transactionTypeSchema = z.enum(["buy", "sell", "deposit", "withdraw"])

/** §8 GET /portfolio/market-inputs/ — inner keys of the maps are UNKNOWN (G5). */
export const marketInputsSchema = z.looseObject({
  usdt_source: z.string(),
  usdt_as_of_date: z.string(),
  current_usd_irr_rate: z.number(),
  historical_usd_days_count: z.number(),
  current_prices: z.record(z.string(), z.unknown()),
  asset_currencies: z.record(z.string(), z.string()),
})

/** §8 transaction row (deposit/withdraw: asset/quantity/price are null). */
export const portfolioTransactionSchema = z.looseObject({
  id: z.number(),
  transaction_type: transactionTypeSchema,
  asset: z.string().nullable(),
  quantity: z.number().nullable(),
  price_per_unit: z.number().nullable(),
  total_amount: z.number(),
  is_capital_flow: z.boolean(),
  transaction_date: z.string(),
  notes: z.string().nullable().optional(),
})

export const transactionsListSchema = z.looseObject({
  portfolio_id: z.number(),
  transactions: z.array(portfolioTransactionSchema),
})

/** §8 POST /portfolio/transactions/ 201. Inner shapes UNKNOWN (G5). */
export const createTransactionResponseSchema = z.looseObject({
  message: z.string(),
  transaction: z.unknown(),
  phase1: z.unknown(),
  phase2_sync: z.unknown(),
})

/** §8 phase1..phase4 envelopes: `{ last_synced_at, data }` (data loosely typed). */
export const portfolioEnvelopeSchema = z.looseObject({
  last_synced_at: z.string(),
  data: z.record(z.string(), z.unknown()),
})
