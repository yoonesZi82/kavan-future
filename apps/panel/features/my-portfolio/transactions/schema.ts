import { z } from "zod"

export const transactionFormSchema = z
  .object({
    transaction_type: z.enum(["deposit", "withdraw", "buy", "sell"]),
    total_amount: z.number().optional(),
    asset: z.string().optional(),
    quantity: z.number().optional(),
    price_per_unit: z.number().optional(),
    transaction_date: z.string().optional(),
    notes: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.transaction_type === "deposit" || value.transaction_type === "withdraw") {
      if (!(typeof value.total_amount === "number" && value.total_amount > 0)) {
        ctx.addIssue({
          code: "custom",
          path: ["total_amount"],
          message: "مبلغ باید بزرگ‌تر از صفر باشد",
        })
      }
      return
    }
    if (!value.asset) {
      ctx.addIssue({
        code: "custom",
        path: ["asset"],
        message: "دارایی الزامی است",
      })
    }
    if (!(typeof value.quantity === "number" && value.quantity > 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["quantity"],
        message: "مقدار باید بزرگ‌تر از صفر باشد",
      })
    }
    if (!(typeof value.price_per_unit === "number" && value.price_per_unit > 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["price_per_unit"],
        message: "قیمت واحد باید بزرگ‌تر از صفر باشد",
      })
    }
  })

export type TransactionFormValues = z.infer<typeof transactionFormSchema>
