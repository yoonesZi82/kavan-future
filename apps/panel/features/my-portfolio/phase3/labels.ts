const DIRECTION_FA: Record<string, string> = {
  Neutral: "خنثی",
  Down: "نزولی",
  Up: "صعودی",
}

const POWER_FA: Record<string, string> = {
  Low: "کم",
  Medium: "متوسط",
  High: "زیاد",
}

const STRUCTURE_FA: Record<string, string> = {
  Decelerating: "کاهنده",
  Linear: "خطی",
  Accelerating: "شتاب‌دار",
}

export function directionLabel(raw: string | undefined | null): string {
  if (!raw) return "—"
  return DIRECTION_FA[raw] ?? raw
}

export function powerLabel(raw: string | undefined | null): string {
  if (!raw) return "—"
  return POWER_FA[raw] ?? raw
}

export function structureLabel(raw: string | undefined | null): string {
  if (!raw) return "—"
  return STRUCTURE_FA[raw] ?? raw
}
