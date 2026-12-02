"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { verifyPayment } from "@/features/payment/api"
import { useAuth } from "@/features/auth/AuthProvider"
import { isApiError } from "@/lib/api/errors"

function CallbackInner() {
  const params = useSearchParams()
  const { refreshUser } = useAuth()
  const [message, setMessage] = useState("در حال تأیید پرداخت...")
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    const Authority = params.get("Authority") || ""
    const Status = params.get("Status") || ""

    ;(async () => {
      if (Status !== "OK") {
        setMessage("پرداخت تأیید نشد یا توسط کاربر لغو شد.")
        return
      }
      if (!Authority) {
        setMessage("شناسه پرداخت موجود نیست.")
        return
      }
      try {
        // Verify exactly once
        const result = await verifyPayment({ Authority, Status })
        setMessage(result.message || "پرداخت با موفقیت تأیید شد.")
        await refreshUser()
      } catch (error) {
        setMessage(
          isApiError(error) ? error.message : "تأیید پرداخت ناموفق بود."
        )
      }
    })()
  }, [params, refreshUser])

  return (
    <div className="flex min-h-screen items-center justify-center p-6 text-sm">
      {message}
    </div>
  )
}

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm">در حال بارگذاری...</div>}>
      <CallbackInner />
    </Suspense>
  )
}
