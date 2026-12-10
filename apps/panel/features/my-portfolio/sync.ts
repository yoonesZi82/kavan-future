/**
 * POST /api/portfolio/transactions/ returns `phase2_sync` (contract decision;
 * `sync_2phase` is obsolete). Its inner shape is UNKNOWN (G5) so it is
 * interpreted loosely. TODO(backend G5)
 */
export type SyncStatus = {
  ok: boolean
  message?: string
  raw: unknown
}

function interpret(value: unknown): SyncStatus | null {
  if (value === null || value === undefined) return null

  if (typeof value === "boolean") {
    return {
      ok: value,
      message: value
        ? "اسنپ‌شات و هشدارها به‌روزرسانی شدند."
        : "محاسبات فاز ۲ کامل نشد.",
      raw: value,
    }
  }

  if (typeof value === "string") {
    const lowered = value.toLowerCase()
    const ok =
      lowered === "ok" ||
      lowered === "success" ||
      lowered === "true" ||
      lowered === "done"
    return { ok, message: value, raw: value }
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>
    const status = record.status ?? record.state ?? record.ok ?? record.success
    if (typeof status === "boolean") {
      return {
        ok: status,
        message:
          typeof record.message === "string" ? record.message : undefined,
        raw: value,
      }
    }
    if (typeof status === "string") {
      const nested = interpret(status)
      return nested
        ? {
            ...nested,
            message:
              typeof record.message === "string"
                ? record.message
                : nested.message,
            raw: value,
          }
        : { ok: false, raw: value }
    }
    // Presence of object without clear failure → treat as ok-ish but unknown
    return {
      ok: true,
      message:
        typeof record.message === "string"
          ? record.message
          : "تراکنش ثبت شد و محاسبات سبد به‌روزرسانی گردید",
      raw: value,
    }
  }

  return { ok: Boolean(value), raw: value }
}

export function readSyncStatus(response: unknown): SyncStatus {
  if (!response || typeof response !== "object") {
    return { ok: false, message: "وضعیت همگام‌سازی نامشخص است.", raw: response }
  }

  const record = response as Record<string, unknown>
  const candidate = record.phase2_sync

  const parsed = interpret(candidate)
  if (!parsed) {
    return {
      ok: false,
      message:
        "وضعیت همگام‌سازی فاز ۲ در پاسخ نبود؛ ثبت تراکنش لزوماً به‌معنای موفقیت فاز ۲ نیست.",
      raw: candidate,
    }
  }
  return parsed
}
