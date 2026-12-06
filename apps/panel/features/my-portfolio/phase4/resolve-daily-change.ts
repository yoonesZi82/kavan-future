/**
 * Product proposal: when yesterday_* is null, backend sends change_percent 0.0.
 * Do NOT show "0%" — show missing. Detect by null yesterday, never by 0.
 * See docs/OPEN-QUESTIONS.md #31.
 */
export type DailyChangeDisplay = {
  current: number | null
  yesterday: number | null
  /** API change_percent when yesterday exists; otherwise null (UI shows —) */
  changePercent: number | null
  missingYesterday: boolean
}

export function resolveDailyChange(input: {
  current: number | null | undefined
  yesterday: number | null | undefined
  changePercent: number | null | undefined
}): DailyChangeDisplay {
  const current =
    typeof input.current === "number" && Number.isFinite(input.current)
      ? input.current
      : null
  const yesterdayMissing =
    input.yesterday === null || input.yesterday === undefined
  const yesterday =
    !yesterdayMissing &&
    typeof input.yesterday === "number" &&
    Number.isFinite(input.yesterday)
      ? input.yesterday
      : null

  if (yesterdayMissing) {
    return {
      current,
      yesterday: null,
      changePercent: null,
      missingYesterday: true,
    }
  }

  const changePercent =
    typeof input.changePercent === "number" &&
    Number.isFinite(input.changePercent)
      ? input.changePercent
      : null

  return {
    current,
    yesterday,
    changePercent,
    missingYesterday: false,
  }
}
