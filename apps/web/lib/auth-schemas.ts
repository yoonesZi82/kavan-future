import { z } from "zod"

/**
 * TODO(backend): confirm phone format. When true, local `09xxxxxxxxx` numbers
 * are converted to `+989xxxxxxxxx` before validation/sending. Disabled until
 * the backend confirms it accepts only the +98 form.
 */
export const NORMALIZE_LOCAL_PHONE = false

export const PHONE_REGEX = /^\+98\d{10}$/

/** `09123456789` -> `+989123456789` (only active when enabled). */
export function normalizeIranPhone(
  value: string,
  enabled = NORMALIZE_LOCAL_PHONE
): string {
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

const HAS_LETTER = /[A-Za-z\u0600-\u06FF]/
const HAS_DIGIT = /\d/
const HAS_SYMBOL = /[^A-Za-z0-9\u0600-\u06FF\s]/

/** Register / credentials: letter + digit + symbol, min 6. */
export const passwordSchema = z
  .string()
  .min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد.")
  .refine((value) => HAS_LETTER.test(value), {
    message: "رمز عبور باید حداقل یک حرف داشته باشد.",
  })
  .refine((value) => HAS_DIGIT.test(value), {
    message: "رمز عبور باید حداقل یک عدد داشته باشد.",
  })
  .refine((value) => HAS_SYMBOL.test(value), {
    message: "رمز عبور باید حداقل یک نماد داشته باشد (مثل ! @ # $).",
  })

export const credentialsSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
})

export type Credentials = z.infer<typeof credentialsSchema>

export const firstNameSchema = z.string().trim().min(1, "نام الزامی است.")
export const lastNameSchema = z
  .string()
  .trim()
  .min(1, "نام خانوادگی الزامی است.")

/** Register-only profile fields. */
export const registerNamesSchema = z.object({
  first_name: firstNameSchema,
  last_name: lastNameSchema,
})

/** Lenient login body (see TODO in auth-api.ts). */
export const loginBodySchema = z.object({
  username: z.string().trim().min(1, "ایمیل یا شماره موبایل الزامی است."),
  password: z.string().min(1, "رمز عبور الزامی است."),
})

/** Login form (react-hook-form). Same lenient rules as `loginBodySchema`. */
export const loginFormSchema = loginBodySchema
export type LoginFormValues = z.input<typeof loginFormSchema>

/** Register form (react-hook-form): names + identity + password confirm. */
export const registerFormSchema = z
  .object({
    first_name: firstNameSchema,
    last_name: lastNameSchema,
    username: usernameSchema,
    password: passwordSchema,
    password_confirm: z.string().min(1, "تأیید رمز عبور الزامی است."),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: "رمز عبور و تأیید آن یکسان نیستند.",
    path: ["password_confirm"],
  })
export type RegisterFormValues = z.input<typeof registerFormSchema>

/** Validate + normalize; returns a Persian error message or the clean body. */
export function parseCredentials(input: {
  username: string
  password: string
}): { ok: true; data: Credentials } | { ok: false; message: string } {
  const result = credentialsSchema.safeParse({
    username: normalizeIranPhone(input.username),
    password: input.password,
  })
  if (result.success) return { ok: true, data: result.data }
  return {
    ok: false,
    message: result.error.issues[0]?.message ?? "ورودی نامعتبر است.",
  }
}

/** Contract §3 login response. `refresh`/`user` kept loose (extra keys allowed). */
export const loginResponseSchema = z.looseObject({
  access: z.string().min(1),
  refresh: z.string().min(1).optional(),
  user: z
    .looseObject({
      id: z.union([z.number(), z.string()]),
      username: z.string(),
      role: z.string(),
    })
    .optional(),
})
