import { z } from "zod"

/**
 * TODO(backend): confirm phone format. When true, local `09xxxxxxxxx` numbers
 * are converted to `+989xxxxxxxxx` before validation/sending. Disabled until
 * the backend confirms it accepts only the +98 form.
 */
export const NORMALIZE_LOCAL_PHONE = false

export const PHONE_REGEX = /^\+98\d{10}$/

/** `09123456789` -> `+989123456789` (only active when NORMALIZE_LOCAL_PHONE). */
export function normalizeIranPhone(value: string, enabled = NORMALIZE_LOCAL_PHONE): string {
  const trimmed = value.trim()
  if (!enabled) return trimmed
  const match = /^0(9\d{9})$/.exec(trimmed)
  return match ? `+98${match[1]}` : trimmed
}

export const usernameSchema = z
  .string()
  .trim()
  .min(1, "ایمیل یا شماره موبایل الزامی است.")
  .refine(
    (value) => z.email().safeParse(value).success || PHONE_REGEX.test(value),
    "ایمیل یا شماره موبایل (+98...) معتبر وارد کنید."
  )

export const passwordSchema = z
  .string()
  .min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد.")

export const credentialsSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
})
export type Credentials = z.infer<typeof credentialsSchema>

export const roleSchema = z.enum(["superadmin", "admin", "member", "customer"])
export type UserRole = z.infer<typeof roleSchema>

export const authUserSchema = z.looseObject({
  id: z.union([z.number(), z.string()]),
  username: z.string(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  role: roleSchema.or(z.string()),
})
export type ApiAuthUser = z.infer<typeof authUserSchema>

export const registerResponseSchema = authUserSchema
export const loginResponseSchema = z.looseObject({
  access: z.string(),
  refresh: z.string(),
  user: authUserSchema.optional(),
})
export const refreshResponseSchema = z.looseObject({ access: z.string() })
export const meResponseSchema = authUserSchema
export const messageResponseSchema = z.looseObject({ message: z.string() })

export const updateMeSchema = z
  .object({
    username: usernameSchema.optional(),
    password: passwordSchema.optional(),
  })
  .refine((v) => v.username !== undefined || v.password !== undefined, {
    message: "حداقل یکی از فیلدها را وارد کنید.",
  })
export type UpdateMeInput = z.infer<typeof updateMeSchema>
