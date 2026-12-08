"use client"

import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import {
  loginRequest,
  redirectToPanelWithAccess,
  type AuthApiError,
} from "@/lib/auth-api"

export function LoginForm() {
  const searchParams = useSearchParams()
  const nextPath = searchParams.get("next") || "/"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function submit() {
    if (status === "loading") return
    setStatus("loading")
    setErrorMessage(null)
    try {
      const { access } = await loginRequest(email, password)
      redirectToPanelWithAccess(access, nextPath)
    } catch (error) {
      const apiError = error as AuthApiError
      setStatus("error")
      setErrorMessage(apiError.message || "ورود ناموفق بود.")
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    event.stopPropagation()
    void submit()
  }

  return (
    <div>
      <div className="text-center">
        <p className="mb-2 text-sm font-semibold text-primary">ورود به حساب</p>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          خوش آمدید
        </h1>
      </div>
      <form
        method="post"
        noValidate
        onSubmit={handleSubmit}
        className="mt-8 flex flex-col gap-4"
      >
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">ایمیل</span>
          <span className="relative">
            <Mail className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="email"
              required
              value={email}
              onValueChange={setEmail}
              className="h-11 ps-10"
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={status === "error"}
            />
          </span>
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="flex items-center justify-between font-medium">
            رمز عبور
            <button
              type="button"
              className="text-xs text-primary hover:underline"
            >
              فراموشی رمز؟
            </button>
          </span>
          <span className="relative">
            <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onValueChange={setPassword}
              className="h-11 ps-10 pe-10"
              autoComplete="current-password"
              aria-invalid={status === "error"}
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
        </label>

        <Button
          type="submit"
          size="lg"
          disabled={status === "loading"}
          className="mt-1 h-11 w-full cursor-pointer rounded-xl bg-gain text-white hover:bg-gain/90"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              در حال ورود...
            </>
          ) : (
            "ورود به پنل"
          )}
        </Button>
      </form>

      <AnimatePresence>
        {errorMessage ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 rounded-xl border border-loss/30 bg-loss/10 px-3 py-3 text-sm text-loss"
            role="alert"
          >
            {errorMessage}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        حساب ندارید؟{" "}
        <Link
          href="/register"
          className={cn("font-medium text-primary hover:underline")}
        >
          ثبت‌نام کنید
        </Link>
      </p>
    </div>
  )
}
