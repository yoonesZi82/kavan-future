import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { formatPercent } from "@/lib/format"
import type { HoldingsStatus } from "../view-model"

type Tone = "gain" | "loss" | "neutral"

const toneDot: Record<Tone, string> = {
  gain: "bg-gain",
  loss: "bg-loss",
  neutral: "bg-muted-foreground",
}

const toneValue: Record<Tone, string> = {
  gain: "text-gain",
  loss: "text-loss",
  neutral: "text-foreground",
}

const countFormat = new Intl.NumberFormat("fa-IR")

type Row = { id: string; label: string; value: React.ReactNode; tone: Tone }

function performer(
  entry: HoldingsStatus["best"],
  tone: Tone
): { value: React.ReactNode; tone: Tone } {
  if (!entry) return { value: "—", tone: "neutral" }
  return {
    tone,
    value: (
      <>
        {entry.name} <bdi dir="ltr">{formatPercent(entry.percent)}</bdi>
      </>
    ),
  }
}

export function PortfolioStatusCard({ status }: { status: HoldingsStatus }) {
  const best = performer(status.best, "gain")
  const worst = performer(status.worst, "loss")

  const rows: Row[] = [
    {
      id: "assets",
      label: "تعداد کل دارایی‌ها",
      value: countFormat.format(status.total),
      tone: "neutral",
    },
    {
      id: "winners",
      label: "دارایی‌های سودده",
      value: countFormat.format(status.winners),
      tone: "gain",
    },
    {
      id: "losers",
      label: "دارایی‌های زیان‌ده",
      value: countFormat.format(status.losers),
      tone: "loss",
    },
    { id: "best", label: "بهترین عملکرد", ...best },
    { id: "worst", label: "بدترین عملکرد", ...worst },
  ]

  return (
    <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="shrink-0 border-b border-border px-4 py-3">
        <CardTitle className="text-sm font-semibold">خلاصه وضعیت سبد</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 px-2 py-1.5">
        <div className="flex min-h-full flex-col justify-between gap-0">
          {rows.map((row) => (
            <div
              key={row.id}
              className="flex shrink-0 items-center justify-between gap-3 rounded-lg px-2 py-1"
            >
              <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-foreground/70">
                <span
                  className={cn("size-2 shrink-0 rounded-full", toneDot[row.tone])}
                  aria-hidden
                />
                {row.label}
              </span>
              <span
                className={cn(
                  "shrink-0 text-xs font-semibold tabular-nums",
                  toneValue[row.tone]
                )}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
