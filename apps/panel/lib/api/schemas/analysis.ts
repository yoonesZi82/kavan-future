import { z } from "zod"

/** §6.1 daily-analysis */
export const dailyAnalysisSchema = z.looseObject({
  date: z.string(),
  asset: z.string(),
  direction: z.string(),
  direction_label: z.string(),
  power_label: z.string(),
  velocity_norm: z.number(),
  acceleration_norm: z.number(),
  structure_label: z.string(),
  range_regime: z.string(),
  static_support: z.number(),
  static_resistance: z.number(),
  crisis: z.boolean(),
  breakout: z.boolean(),
  fib_236_alert: z.boolean(),
  fib_236_message: z.string(),
  risk_assessment: z.string(),
  signal: z.string(),
  alert_start_time: z.string(),
})
export const dailyAnalysisListSchema = z.array(dailyAnalysisSchema)

/** §6.2 swing2/geram18/db */
export const swing2Geram18Schema = dailyAnalysisSchema.extend({
  dynamic_support_value: z.number(),
  dynamic_resistance_value: z.number(),
  fib_236_strong_alert: z.boolean(),
  fib_236_strong_message: z.string(),
  fib_236_level: z.number(),
})
export const swing2Geram18ListSchema = z.array(swing2Geram18Schema)

/** §6.3 full models + §6.4 pipeline — UNKNOWN shapes (G5). TODO(backend) */
export const unknownRowsSchema = z.array(z.record(z.string(), z.unknown()))
export const unknownPipelineSchema = z.unknown()
