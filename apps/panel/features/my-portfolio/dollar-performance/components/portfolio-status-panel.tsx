import { ActivityIcon } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { PORTFOLIO_STATUS } from "../mock-data"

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

export function PortfolioStatusPanel() {
  const { direction, recommendation } = PORTFOLIO_STATUS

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
        <CardTitle className="relative flex items-center gap-2 text-sm font-bold">
          <span className="flex size-7 items-center justify-center rounded-lg bg-gain/15 text-gain shadow-[0_0_18px_color-mix(in_oklab,var(--gain)_28%,transparent)]">
            <ActivityIcon className="size-3.5" aria-hidden />
          </span>
          وضعیت سبد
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
          <p className="text-xs font-medium leading-relaxed text-muted-foreground">
            {recommendation}
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}
