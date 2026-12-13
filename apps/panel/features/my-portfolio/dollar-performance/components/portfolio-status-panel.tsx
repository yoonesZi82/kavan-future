import { ActivityIcon, LightbulbIcon } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { FakeDataBadge } from "@/features/my-portfolio/components/fake-data-badge"
import { PORTFOLIO_STATUS } from "../mock-data"
import type { PortfolioStatusContent } from "../types"

const toneClass = {
  gain: "border-gain/30 bg-gain/10 text-gain",
  neutral: "border-border bg-muted/30 text-foreground",
  info: "border-chart-4/30 bg-chart-4/10 text-chart-4",
} as const

const toneGlow = {
  gain: "[text-shadow:0_0_14px_color-mix(in_oklab,var(--color-gain)_70%,transparent)]",
  neutral: "",
  info: "[text-shadow:0_0_14px_color-mix(in_oklab,var(--color-chart-4)_70%,transparent)]",
} as const

type PortfolioStatusPanelProps = {
  status?: PortfolioStatusContent | null
}

export function PortfolioStatusPanel({ status }: PortfolioStatusPanelProps) {
  const data = status ?? PORTFOLIO_STATUS
  const isFake = !status
  const { direction, recommendation, checks } = data

  return (
    <Card className="gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="relative overflow-hidden border-b border-border px-3 py-2.5">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_100%_0%,color-mix(in_oklab,var(--gain)_14%,transparent),transparent_55%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 end-0 w-1 bg-gradient-to-b from-gain via-gain/70 to-transparent"
        />
        <CardTitle className="relative flex items-center justify-between gap-2 text-sm font-bold">
          <span className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-gain/15 text-gain shadow-[0_0_18px_color-mix(in_oklab,var(--gain)_28%,transparent)]">
              <ActivityIcon className="size-3.5" aria-hidden />
            </span>
            وضعیت سبد
          </span>
          {isFake ? <FakeDataBadge /> : null}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5 px-2.5 py-2.5">
        <div
          className={cn(
            "rounded-xl border px-3 py-3 text-center",
            toneClass[direction.tone]
          )}
        >
          <p className="text-[11px] font-semibold opacity-80">
            {direction.label}
          </p>
          <p
            className={cn(
              "mt-1 text-base font-extrabold",
              toneGlow[direction.tone]
            )}
          >
            {direction.value}
          </p>
        </div>

        {recommendation ? (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-2.5">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <LightbulbIcon className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0 space-y-0.5">
              <p className="text-[10px] font-semibold tracking-wide text-amber-700 dark:text-amber-300">
                توصیه
              </p>
              <p className="text-xs font-medium leading-relaxed text-foreground/85">
                {recommendation}
              </p>
            </div>
          </div>
        ) : null}

        {checks.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {checks.map((item) => (
              <li
                key={item.id}
                className="inline-flex items-center gap-1 rounded-lg border border-gain/25 bg-gain/10 px-2 py-1 text-[11px] font-medium"
              >
                <span className="text-muted-foreground">{item.label}:</span>
                <span className="text-foreground">{item.value}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  )
}
