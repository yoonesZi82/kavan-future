import { z } from "zod"

/** §5.1 single-value series */
export const singleValuePointSchema = z.looseObject({
  date: z.string(),
  value: z.number(),
})
export const singleValueSeriesSchema = z.array(singleValuePointSchema)

/** §5.2 latest value */
export const latestValueSchema = singleValuePointSchema

/** §5.3 tala18-abshodeh-estjt */
export const pricePointSchema = z.looseObject({
  date: z.string(),
  price: z.number(),
})
export const priceSeriesSchema = z.array(pricePointSchema)

/** §5.4 OHL — documented WITHOUT close (G7), close kept optional */
export const ohlPointSchema = z.looseObject({
  date: z.string(),
  open: z.number(),
  high: z.number(),
  low: z.number(),
  close: z.number().optional(), // TODO(backend G7)
})
export const ohlSeriesSchema = z.array(ohlPointSchema)

/** §5.5 OHLC */
export const ohlcPointSchema = z.looseObject({
  date: z.string(),
  open: z.number(),
  high: z.number(),
  low: z.number(),
  close: z.number(),
})
export const ohlcSeriesSchema = z.array(ohlcPointSchema)

/** §5.6 OHLCV raw (timestamp = unix seconds) */
export const ohlcvPointSchema = ohlcPointSchema.extend({
  timestamp: z.number(),
  volume: z.number(),
})
export const ohlcvSeriesSchema = z.array(ohlcvPointSchema)

/** §5.7 signal-power-gold */
export const signalPowerGoldSchema = z.array(
  z.looseObject({
    date: z.string(),
    ma10: z.number(),
    deviation: z.number(),
    signal: z.string(),
  })
)

/** §5.8 silver-shemsh-ime */
export const silverShemshImeSchema = z.array(
  z.looseObject({
    date: z.string(),
    contract: z.string(),
    last_settlement: z.number(),
    first_traded: z.number(),
    last_traded: z.number(),
    high_price: z.number(),
    low_price: z.number(),
  })
)

/** §5.9 full-table models — UNKNOWN columns (G5). TODO(backend) */
export const fullTableSchema = z.array(z.record(z.string(), z.unknown()))
export type FullTableRow = Record<string, unknown>
