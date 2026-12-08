export const SITE_NAME = "آینده‌کاوان"

export const SITE_DEFAULT_DESCRIPTION =
  "پنل معاملاتی و رصد بازار آینده‌کاوان"

export const SITE_LOCALE = "fa_IR"

export function getSiteUrl(): URL {
  // Prefer build-time public env; fall back without throwing so metadata stays static.
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim()
  return new URL(raw && raw.length > 0 ? raw : "http://localhost:3004")
}
