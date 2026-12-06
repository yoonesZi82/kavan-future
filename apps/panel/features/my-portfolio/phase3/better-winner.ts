export type BetterWinner = "portfolio" | "asset" | "unknown"

export function resolveBetter(
  better: string | undefined | null
): BetterWinner {
  const raw = (better || "").toLowerCase().trim()
  if (raw === "portfolio") return "portfolio"
  if (raw === "asset") return "asset"
  return "unknown"
}

/** Emoji next to winner label per guide. */
export function betterEmoji(winner: BetterWinner): string {
  if (winner === "portfolio" || winner === "asset") return "🏆"
  return ""
}
