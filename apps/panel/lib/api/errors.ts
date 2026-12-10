/** HTTP 429 (e.g. register is limited to 5 requests/minute). */
export const RATE_LIMIT_MESSAGE =
  "تعداد درخواست‌ها بیش از حد مجاز است؛ یک دقیقه بعد دوباره تلاش کنید."

export type ApiError = {
  status: number
  message: string
  raw: unknown
}

function messageFromBody(data: unknown): string | null {
  if (!data || typeof data !== "object") return null
  const record = data as Record<string, unknown>
  const error = record.error
  const detail = record.detail

  if (typeof error === "string" && error.trim()) return error
  if (typeof detail === "string" && detail.trim()) return detail
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map(String).join(", ")
  }
  if (detail && typeof detail === "object") {
    try {
      return JSON.stringify(detail)
    } catch {
      return "خطای اعتبارسنجی"
    }
  }
  return null
}

export function toApiError(error: unknown): ApiError {
  if (
    error &&
    typeof error === "object" &&
    "isAxiosError" in error &&
    (error as { isAxiosError?: boolean }).isAxiosError
  ) {
    const axiosErr = error as {
      response?: { status?: number; data?: unknown }
      message?: string
    }
    const status = axiosErr.response?.status ?? 0
    // 429 always gets the friendly Persian copy (backend body is English).
    const fromBody =
      status === 429 ? RATE_LIMIT_MESSAGE : messageFromBody(axiosErr.response?.data)
    const fallbackByStatus =
      status >= 500
        ? "خطای داخلی سرور"
        : status === 404
          ? "منبع پیدا نشد"
          : status === 403
            ? "دسترسی مجاز نیست"
            : status === 429
              ? RATE_LIMIT_MESSAGE
              : status === 401
              ? "نشست نامعتبر است"
              : status === 0
                ? "ارتباط با سرور برقرار نشد"
                : "خطای ناشناخته سرور"
    const rawAxios = axiosErr.message ?? ""
    const message =
      fromBody ??
      (rawAxios && !/status code \d+/i.test(rawAxios)
        ? rawAxios
        : fallbackByStatus)
    return { status, message, raw: axiosErr.response?.data ?? error }
  }

  if (error instanceof Error) {
    return { status: 0, message: error.message, raw: error }
  }

  return { status: 0, message: "خطای ناشناخته", raw: error }
}

export function isApiError(value: unknown): value is ApiError {
  return (
    !!value &&
    typeof value === "object" &&
    "status" in value &&
    "message" in value &&
    "raw" in value
  )
}
