import { TrendingDownIcon, TrendingUpIcon } from "lucide-react"
import { Card } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { formatPercent, formatToman, formatUsd } from "@/lib/format"
import { fakeSparkline } from "../fake-data"
import type { PortfolioTotals } from "../view-model"
import { FakeDataBadge } from "./fake-data-badge"
import { MiniSparkline } from "./mini-sparkline"

type Tone = "gain" | "loss" | "neutral"

/** Direction-isolated percent so the sign never jumps to the wrong side in RTL. */
function Pct({ value }: { value: number | null }) {
  if (value === null) return null
  return <bdi dir="ltr">{formatPercent(value)}</bdi>
}

function toneOf(n: number | null | undefined): Tone {
  if (n === null || n === undefined || n === 0) return "neutral"
  return n > 0 ? "gain" : "loss"
}

const toneText: Record<Tone, string> = {
  gain: "text-gain",
  loss: "text-loss",
  neutral: "text-muted-foreground",
}

function ChangeLine({
  tone,
  children,
}: {
  tone: Tone
  children: React.ReactNode
}) {
  const Icon = tone === "loss" ? TrendingDownIcon : TrendingUpIcon
  return (
    <p
      className={cn(
        "flex items-center gap-1 text-xs font-semibold tabular-nums",
        toneText[tone]
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  )
}

type KpiCardProps = {
  title: string
  value: string
  unit?: string
  tone: Tone
  changeText: React.ReactNode
  /** Real series if the API provides one, else the card shows a flagged fake. */
  sparkline: { values: readonly number[]; fake: boolean }
}

function KpiCard({
  title,
  value,
  unit,
  tone,
  changeText,
  sparkline,
}: KpiCardProps) {
  return (
    <Card className="gap-3 p-4 ring-inset">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium text-foreground/70">{title}</p>
          {sparkline.fake ? <FakeDataBadge /> : null}
        </div>
        <div className="w-20 shrink-0">
          <MiniSparkline
            values={sparkline.values}
            className={tone === "loss" ? "text-loss" : "text-gain"}
          />
        </div>
      </div>
      <p className="flex items-baseline gap-1 text-xl font-bold tracking-tight tabular-nums sm:text-2xl">
        {value}
        {unit ? (
          <span className="text-xs font-medium text-muted-foreground">
            {unit}
          </span>
        ) : null}
      </p>
      {changeText ? (
        <ChangeLine tone={tone}>{changeText}</ChangeLine>
      ) : (
        <p className="text-xs text-muted-foreground">—</p>
      )}
    </Card>
  )
}

function TotalChangeCard({ totals }: { totals: PortfolioTotals }) {
  const percent = totals.totalPnlPercent
  const tone = toneOf(percent)
  const radius = 18
  const circumference = 2 * Math.PI * radius
  const fill = percent === null ? 0 : Math.min(Math.abs(percent), 100) / 100
  const offset = circumference * (1 - fill)

  return (
    <Card className="flex flex-row items-center gap-4 p-4 ring-inset">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs font-medium text-foreground/70">تغییر کلی</p>
        <p
          className={cn(
            "text-xl font-bold tabular-nums sm:text-2xl",
            percent === null ? "text-foreground" : toneText[tone]
          )}
          dir="ltr"
        >
          {formatPercent(percent)}
        </p>
        <p className="text-xs font-medium text-foreground/70">
          {totals.totalPnl === null
            ? "—"
            : `${formatToman(totals.totalPnl)} تومان`}
        </p>
      </div>
      <svg viewBox="0 0 48 48" className="size-14 shrink-0" aria-hidden>
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="text-muted-foreground/25"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            "origin-center -rotate-90",
            tone === "loss" ? "text-loss" : "text-gain"
          )}
        />
      </svg>
    </Card>
  )
}

type PortfolioKpiCardsProps = {
  totals: PortfolioTotals
  totalValueUsd: number | null
  /** Real daily change of the USD portfolio value (phase 4), if known. */
  dailyChangePercent: number | null
  /** Real value series from phase 2 in the currently selected currency. */
  valueSeries: { currency: "USD" | "IRR"; values: readonly number[] } | null
}

export function PortfolioKpiCards({
  totals,
  totalValueUsd,
  dailyChangePercent,
  valueSeries,
}: PortfolioKpiCardsProps) {
  const realSeries = (currency: "USD" | "IRR") =>
    valueSeries && valueSeries.currency === currency && valueSeries.values.length > 1
      ? { values: valueSeries.values, fake: false }
      : null

  const usdSeries = realSeries("USD") ?? {
    values: fakeSparkline(dailyChangePercent),
    fake: true,
  }
  const irrSeries = realSeries("IRR") ?? {
    values: fakeSparkline(totals.totalPnl),
    fake: true,
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <TotalChangeCard totals={totals} />
      <KpiCard
        title="سود و زیان تحقق‌نیافته"
        value={formatToman(totals.unrealized)}
        unit="تومان"
        tone={toneOf(totals.unrealized)}
        changeText={<Pct value={totals.unrealizedPercent} />}
        sparkline={{ values: fakeSparkline(totals.unrealized), fake: true }}
      />
      <KpiCard
        title="سود و زیان تحقق‌یافته"
        value={formatToman(totals.realized)}
        unit="تومان"
        tone={toneOf(totals.realized)}
        changeText={<Pct value={totals.realizedPercent} />}
        sparkline={{ values: fakeSparkline(totals.realized), fake: true }}
      />
      <KpiCard
        title="ارزش کل سبد به دلار"
        value={formatUsd(totalValueUsd)}
        tone={toneOf(dailyChangePercent)}
        changeText={
          dailyChangePercent === null ? null : (
            <>
              <Pct value={dailyChangePercent} /> امروز
            </>
          )
        }
        sparkline={usdSeries}
      />
      <KpiCard
        title="ارزش کل سبد تومان"
        value={formatToman(totals.totalValue)}
        unit="تومان"
        tone={toneOf(totals.totalPnl)}
        changeText={<Pct value={totals.totalPnlPercent} />}
        sparkline={irrSeries}
      />
    </div>
  )
}
