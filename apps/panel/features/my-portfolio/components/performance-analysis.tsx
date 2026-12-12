import {
  ActivityIcon,
  AlertTriangleIcon,
  GaugeIcon,
  LayersIcon,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { QueryErrorState } from "@/components/feedback/query-error-state"
import { formatPercent, formatToman } from "@/lib/format"
import {
  directionLabel,
  powerLabel,
  structureLabel,
} from "../phase3/labels"
import type { Phase3Data } from "../phase3/types"

type Tone = "info" | "warning" | "danger" | "success"

const toneClass: Record<Tone, string> = {
  info: "bg-chart-4/15 text-chart-4",
  warning: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  danger: "bg-loss/15 text-loss",
  success: "bg-gain/15 text-gain",
}

type Block = {
  id: string
  title: string
  icon: typeof ActivityIcon
  tone: Tone
  meta?: React.ReactNode
  body: React.ReactNode
}

function numericTone(n: number | null | undefined): Tone {
  if (n == null || n === 0) return "info"
  return n > 0 ? "success" : "danger"
}

function buildBlocks(data: Phase3Data): Block[] {
  const twr = data.twr_analysis
  const signals = data.signals
  const comparison = data.comparison

  // ── وضعیت سبد ─────────────────────────────────────────────
  const status: Block = twr?.insufficient_data || !twr
    ? {
        id: "status",
        title: "وضعیت سبد",
        icon: ActivityIcon,
        tone: "info",
        body: "داده کافی برای تحلیل نیست",
      }
    : {
        id: "status",
        title: "وضعیت سبد",
        icon: ActivityIcon,
        tone: numericTone(twr.return_3_percent),
        meta:
          twr.return_3_percent == null ? undefined : (
            <bdi dir="ltr">{formatPercent(twr.return_3_percent)}</bdi>
          ),
        body: (
          <>
            جهت {directionLabel(twr.direction_3)}، شدت {powerLabel(twr.power_3)}
            ، ساختار {structureLabel(twr.structure_3)}
            {twr.structure_message ? ` — ${twr.structure_message}` : ""}
          </>
        ),
      }

  // ── سطوح کلیدی ────────────────────────────────────────────
  const levels = twr?.current_levels
  const levelParts = [
    levels?.static_support != null
      ? `حمایت ${formatToman(levels.static_support)}`
      : null,
    levels?.static_resistance != null
      ? `مقاومت ${formatToman(levels.static_resistance)}`
      : null,
    levels?.dynamic_support_value != null
      ? `حمایت پویا ${formatToman(levels.dynamic_support_value)}`
      : null,
    levels?.dynamic_resistance_value != null
      ? `مقاومت پویا ${formatToman(levels.dynamic_resistance_value)}`
      : null,
  ].filter((part): part is string => part !== null)
  const keyLevels: Block = {
    id: "levels",
    title: "سطوح کلیدی",
    icon: LayersIcon,
    tone: "info",
    body: levelParts.length > 0 ? levelParts.join(" · ") : "سطح کلیدی‌ای ثبت نشده است",
  }

  // ── بحران و شکست ──────────────────────────────────────────
  const crisis = signals?.crisis
  const breakout = signals?.breakout
  const alertLines = [
    crisis?.is_active ? crisis.message : null,
    breakout?.is_active ? breakout.message : null,
  ].filter((line): line is string => !!line)
  const crisisBlock: Block = {
    id: "crisis",
    title: "بحران و شکست",
    icon: AlertTriangleIcon,
    tone: crisis?.is_active ? "danger" : breakout?.is_active ? "warning" : "success",
    body: alertLines.length > 0 ? alertLines.join(" · ") : "وضعیت عادی",
  }

  // ── ریسک و مقایسه ─────────────────────────────────────────
  const risk = signals?.risk
  const drawdown =
    risk?.drawdown_percent != null ? -Math.abs(risk.drawdown_percent) : null
  const riskParts = [
    risk?.risk_label,
    risk?.message,
    comparison?.summary?.message,
  ].filter((part): part is string => !!part)
  const riskBlock: Block = {
    id: "risk",
    title: "ریسک و مقایسه",
    icon: GaugeIcon,
    tone: drawdown == null ? "info" : drawdown < 0 ? "warning" : "success",
    meta:
      drawdown == null ? undefined : (
        <bdi dir="ltr">{formatPercent(drawdown)}</bdi>
      ),
    body: riskParts.length > 0 ? riskParts.join(" · ") : "داده‌ای برای نمایش نیست",
  }

  return [status, keyLevels, crisisBlock, riskBlock]
}

function AnalysisItem({ block }: { block: Block }) {
  const Icon = block.icon
  return (
    <div className="flex min-h-0 flex-col justify-center rounded-xl border border-border/70 bg-muted/20 px-3 py-3">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full",
              toneClass[block.tone]
            )}
          >
            <Icon className="size-3.5" aria-hidden />
          </span>
          <p className="text-xs font-semibold">{block.title}</p>
        </div>
        {block.meta ? (
          <span
            className={cn(
              "shrink-0 text-xs font-bold tabular-nums",
              block.tone === "success" && "text-gain",
              block.tone === "danger" && "text-loss",
              block.tone === "warning" && "text-amber-600 dark:text-amber-400"
            )}
          >
            {block.meta}
          </span>
        ) : null}
      </div>
      <p className="text-sm font-medium leading-relaxed text-foreground/80">
        {block.body}
      </p>
    </div>
  )
}

type PerformanceAnalysisProps = {
  data: Phase3Data
  isLoading: boolean
  isFetching: boolean
  error: unknown
  onRetry: () => void
}

export function PerformanceAnalysis({
  data,
  isLoading,
  isFetching,
  error,
  onRetry,
}: PerformanceAnalysisProps) {
  return (
    <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="shrink-0 border-b border-border px-4 py-3">
        <CardTitle className="text-sm font-semibold">تحلیل عملکرد سبد</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 px-3 py-3">
        {isLoading ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : error ? (
          <QueryErrorState
            error={error}
            titleOverride="تحلیل پیشرفته در دسترس نیست"
            isRetrying={isFetching}
            onRetry={onRetry}
          />
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {buildBlocks(data).map((block) => (
              <AnalysisItem key={block.id} block={block} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
