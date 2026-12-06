import type { ColorHint } from "./types"

export type ColorHintClasses = {
  border: string
  bg: string
  text: string
}

const MAP: Record<ColorHint, ColorHintClasses> = {
  green: {
    border: "border-gain/40",
    bg: "bg-gain/10",
    text: "text-gain",
  },
  orange: {
    border: "border-orange-500/40",
    bg: "bg-orange-500/10",
    text: "text-orange-700 dark:text-orange-400",
  },
  red: {
    border: "border-loss/40",
    bg: "bg-loss/10",
    text: "text-loss",
  },
  dark_red: {
    border: "border-red-900/50",
    bg: "bg-red-900/15",
    text: "text-red-800 dark:text-red-300",
  },
}

const FALLBACK: ColorHintClasses = {
  border: "border-border",
  bg: "bg-muted/30",
  text: "text-muted-foreground",
}

/** Prefer `color_hint`; fall back to prose alias `hint_color`. */
export function resolveColorHint(
  colorHint: string | undefined | null,
  hintColor?: string | undefined | null
): ColorHint | null {
  const raw = (colorHint || hintColor || "").toLowerCase().trim()
  if (
    raw === "green" ||
    raw === "orange" ||
    raw === "red" ||
    raw === "dark_red"
  ) {
    return raw
  }
  return null
}

export function colorHintClasses(
  colorHint: string | undefined | null,
  hintColor?: string | undefined | null
): ColorHintClasses {
  const key = resolveColorHint(colorHint, hintColor)
  return key ? MAP[key] : FALLBACK
}
