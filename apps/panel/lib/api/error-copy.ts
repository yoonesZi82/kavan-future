import { isApiError, RATE_LIMIT_MESSAGE } from "@/lib/api/errors"

export type FriendlyErrorCopy = {
  title: string
  description: string
  hint?: string
  statusLabel?: string
}

export function getFriendlyErrorCopy(error: unknown): FriendlyErrorCopy {
  const status = isApiError(error)
    ? error.status
    : error &&
        typeof error === "object" &&
        "status" in error &&
        typeof (error as { status: unknown }).status === "number"
      ? (error as { status: number }).status
      : 0

  const serverMessage = isApiError(error)
    ? error.message
    : error instanceof Error
      ? error.message
      : null

  const looksLikeAxiosStatus =
    !!serverMessage && /status code \d+/i.test(serverMessage)

  switch (status) {
    case 400:
      return {
        title: "درخواست نامعتبر بود",
        description:
          !looksLikeAxiosStatus && serverMessage
            ? serverMessage
            : "پارامترهای ارسالی با انتظار سرور هم‌خوانی ندارد.",
        hint: "اگر فیلتر یا فرم را تغییر داده‌اید، دوباره بررسی کنید.",
        statusLabel: "۴۰۰",
      }
    case 401:
      return {
        title: "نشست شما منقضی شده",
        description: "برای ادامه باید دوباره وارد حساب شوید.",
        hint: "بعد از ورود، همین صفحه را تازه کنید.",
        statusLabel: "۴۰۱",
      }
    case 403:
      return {
        title: "دسترسی کافی نیست",
        description: "سطح اشتراک یا نقش شما برای این بخش کافی نیست.",
        hint: "از بخش اشتراک‌ها پلن مناسب را بررسی کنید.",
        statusLabel: "۴۰۳",
      }
    case 429:
      return {
        title: "درخواست‌ها بیش از حد مجاز",
        description: RATE_LIMIT_MESSAGE,
        statusLabel: "۴۲۹",
      }
    case 404:
      return {
        title: "موردی پیدا نشد",
        description: "منبع درخواستی در حال حاضر در دسترس نیست.",
        statusLabel: "۴۰۴",
      }
    case 500:
    case 502:
    case 503:
      return {
        title: "سرور موقتاً پاسخگو نیست",
        description:
          "یک خطای داخلی در سرویس رخ داده. معمولاً ظرف چند لحظه برطرف می‌شود.",
        hint:
          !looksLikeAxiosStatus && serverMessage
            ? serverMessage
            : "اگر چند بار تلاش کردید و ادامه داشت، به پشتیبانی پیام دهید.",
        statusLabel: String(status),
      }
    case 0:
      return {
        title: "ارتباط برقرار نشد",
        description:
          "اتصال به سرور قطع است یا پاسخ دریافت نشد. اینترنت و آدرس API را چک کنید.",
        hint: "اگر بک‌اند لوکال است، مطمئن شوید روی پورت ۸۰۰۰ روشن باشد.",
        statusLabel: "شبکه",
      }
    default:
      return {
        title: "بارگذاری ناموفق بود",
        description:
          !looksLikeAxiosStatus && serverMessage
            ? serverMessage
            : "نتوانستیم داده‌ها را دریافت کنیم. یک‌بار دیگر تلاش کنید.",
        statusLabel: status ? String(status) : undefined,
      }
  }
}
