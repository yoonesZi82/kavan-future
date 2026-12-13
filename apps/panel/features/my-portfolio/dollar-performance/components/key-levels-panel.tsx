import { CrosshairIcon } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { FakeDataBadge } from "@/features/my-portfolio/components/fake-data-badge"
import { CURRENT_PORTFOLIO_USD, KEY_LEVELS } from "../mock-data"
import type { KeyLevel, KeyLevelKind } from "../types"

const GAIN_GLOW =
  "[text-shadow:0_0_14px_color-mix(in_oklab,var(--color-gain)_70%,transparent)]"
const LOSS_GLOW =
  "[text-shadow:0_0_14px_color-mix(in_oklab,var(--color-loss)_70%,transparent)]"

function LevelDot({ kind }: { kind: KeyLevelKind }) {
  return (
    <span
      className={cn(
        "size-1.5 shrink-0 rounded-full",
        kind === "support" ? "bg-gain" : "bg-loss"
      )}
      style={{ animation: "level-dot-blink 1.2s ease-in-out infinite" }}
      aria-hidden
    />
  )
}

function isPositiveDistance(distance: string) {
  const trimmed = distance.trim()
  return trimmed.startsWith("+") || trimmed.startsWith("＋")
}

type KeyLevelsPanelProps = {
  currentUsdLabel?: string | null
  levels?: readonly KeyLevel[] | null
}

export function KeyLevelsPanel({
  currentUsdLabel,
  levels,
}: KeyLevelsPanelProps) {
  const rows = levels?.length ? levels : KEY_LEVELS
  const valueLabel = currentUsdLabel ?? CURRENT_PORTFOLIO_USD
  const isFake = !levels?.length

  return (
    <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden py-0 ring-inset">
      <style>{`
        @keyframes level-dot-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.2; }
        }
      `}</style>
      <CardHeader className="relative shrink-0 overflow-hidden border-b border-border px-3 py-2.5">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_100%_0%,color-mix(in_oklab,var(--chart-4)_14%,transparent),transparent_55%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 end-0 w-1 bg-gradient-to-b from-chart-4 via-chart-4/70 to-transparent"
        />
        <CardTitle className="relative flex items-center justify-between gap-2 text-sm font-bold">
          <span className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-chart-4/15 text-chart-4 shadow-[0_0_18px_color-mix(in_oklab,var(--chart-4)_28%,transparent)]">
              <CrosshairIcon className="size-3.5" aria-hidden />
            </span>
            سطوح کلیدی
          </span>
          {isFake ? <FakeDataBadge /> : null}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col justify-between gap-2 px-2.5 py-2.5">
        <div className="relative overflow-hidden rounded-xl border border-gain/25 bg-gain/5 px-3 py-3 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gain/20 blur-3xl"
          />
          <p className="relative text-[11px] font-semibold text-muted-foreground">
            ارزش فعلی سبد
          </p>
          <p
            className={cn(
              "relative mt-0.5 text-2xl font-extrabold tabular-nums text-gain sm:text-3xl",
              GAIN_GLOW
            )}
          >
            ${valueLabel}
          </p>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/70">
          <table className="w-full flex-1 text-xs">
            <thead>
              <tr className="border-b border-border/70 bg-muted/30 text-muted-foreground">
                <th className="px-2 py-2 text-start font-semibold">سطح</th>
                <th className="px-2 py-2 text-start font-semibold">دلار</th>
                <th className="px-2 py-2 text-start font-semibold">فاصله</th>
              </tr>
            </thead>
            <tbody className="[&>tr]:h-[1px]">
              {rows.map((level) => {
                const positive = isPositiveDistance(level.distance)

                return (
                  <tr
                    key={level.id}
                    className="border-b border-border/50 last:border-b-0"
                  >
                    <td className="px-2 py-2.5 font-semibold text-foreground/85">
                      <span className="inline-flex items-center gap-1.5">
                        <LevelDot kind={level.kind} />
                        {level.label}
                      </span>
                    </td>
                    <td className="px-2 py-2.5 font-medium tabular-nums">
                      ${level.dollar}
                    </td>
                    <td
                      className={cn(
                        "px-2 py-2.5 font-bold tabular-nums",
                        positive ? "text-gain" : "text-loss",
                        positive ? GAIN_GLOW : LOSS_GLOW
                      )}
                    >
                      {level.distance}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
