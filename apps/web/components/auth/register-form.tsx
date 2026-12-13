"use client"

import { useState } from "react"
import Link from "next/link"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, EyeOff, Loader2, Lock } from "lucide-react"
import { FieldError } from "@/components/auth/field-error"
import { IdentityField } from "@/components/auth/identity-field"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import {
  redirectToPanelWithAccess,
  registerRequest,
  type AuthApiError,
} from "@/lib/auth-api"
import { registerFormSchema, type RegisterFormValues } from "@/lib/auth-schemas"

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      username: "",
      password: "",
      password_confirm: "",
    },
  })

  const serverError = errors.root?.server?.message

  async function onSubmit(values: RegisterFormValues) {
    clearErrors("root.server")
    try {
      // Register returns no tokens; registerRequest logs in right after.
      const { access } = await registerRequest({
        firstName: values.first_name,
        lastName: values.last_name,
        username: values.username,
        password: values.password,
      })
      redirectToPanelWithAccess(access, "/")
    } catch (error) {
      const apiError = error as AuthApiError
      setError("root.server", {
        type: String(apiError.status ?? "server"),
        message: apiError.message || "ثبت‌نام ناموفق بود.",
      })
    }
  }

  return (
    <div>
      <div className="text-center">
        <p className="mb-2 text-sm font-semibold text-primary">ساخت حساب</p>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          شروع رایگان
        </h1>
      </div>

      <form
        method="post"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 flex flex-col gap-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <Controller
            control={control}
            name="first_name"
            render={({ field, fieldState }) => (
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium">نام</span>
                <Input
                  ref={field.ref}
                  name={field.name}
                  type="text"
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  className="h-12 rounded-xl"
                  placeholder="علی"
                  autoComplete="given-name"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                <FieldError error={fieldState.error} />
              </label>
            )}
          />
          <Controller
            control={control}
            name="last_name"
            render={({ field, fieldState }) => (
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium">نام خانوادگی</span>
                <Input
                  ref={field.ref}
                  name={field.name}
                  type="text"
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  className="h-12 rounded-xl"
                  placeholder="رضایی"
                  autoComplete="family-name"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                <FieldError error={fieldState.error} />
              </label>
            )}
          />
        </div>

        <Controller
          control={control}
          name="username"
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-1.5">
              <IdentityField
                onChange={field.onChange}
                invalid={fieldState.invalid || Boolean(serverError)}
                disabled={isSubmitting}
              />
              <FieldError error={fieldState.error} />
            </div>
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">رمز عبور</span>
              <span className="relative">
                <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={field.ref}
                  name={field.name}
                  type={showPassword ? "text" : "password"}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  className="h-12 rounded-xl ps-10 pe-10"
                  placeholder="حرف، عدد و نماد — حداقل ۶ کاراکتر"
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid || Boolean(serverError)}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "مخفی کردن رمز" : "نمایش رمز"}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </span>
              <p className="text-[11px] leading-4 text-muted-foreground">
                باید شامل حرف، عدد و نماد باشد (مثل Abcd12!).
              </p>
              <FieldError error={fieldState.error} />
            </label>
          )}
        />

        <Controller
          control={control}
          name="password_confirm"
          render={({ field, fieldState }) => (
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">تأیید رمز عبور</span>
              <span className="relative">
                <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={field.ref}
                  name={field.name}
                  type={showPasswordConfirm ? "text" : "password"}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  className="h-12 rounded-xl ps-10 pe-10"
                  placeholder="تکرار رمز عبور"
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid || Boolean(serverError)}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  aria-label={
                    showPasswordConfirm ? "مخفی کردن رمز" : "نمایش رمز"
                  }
                  onClick={() => setShowPasswordConfirm((value) => !value)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPasswordConfirm ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </span>
              <FieldError error={fieldState.error} />
            </label>
          )}
        />

        <p className="text-[11px] leading-5 text-muted-foreground">
          با ادامه، شرایط استفاده و حریم خصوصی را می‌پذیرید.
        </p>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-12 w-full cursor-pointer rounded-xl bg-gain text-white hover:bg-gain/90"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              در حال ساخت حساب...
            </>
          ) : (
            "ایجاد حساب"
          )}
        </Button>
      </form>

      <AnimatePresence>
        {serverError ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 rounded-xl border border-loss/30 bg-loss/10 px-3 py-3 text-sm text-loss"
            role="alert"
          >
            {serverError}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        قبلاً ثبت‌نام کرده‌اید؟{" "}
        <Link
          href="/login"
          className={cn("font-medium text-primary hover:underline")}
        >
          وارد شوید
        </Link>
      </p>
    </div>
  )
}
