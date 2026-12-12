import { useId } from "react"
import { cn } from "@workspace/ui/lib/utils"

type MiniSparklineProps = {
  values: readonly number[]
  /** Tailwind text color class; the stroke and fill use `currentColor`. */
  className?: string
}

const W = 100
const H = 32

/** Tiny area sparkline (SVG, stretches to the container width). */
export function MiniSparkline({ values, className }: MiniSparklineProps) {
  const gradientId = useId()
  if (values.length < 2) return null

  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min || 1
  const step = W / (values.length - 1)
  const points = values.map((value, index) => {
    const x = index * step
    const y = H - 3 - ((value - min) / span) * (H - 8)
    return [x, y] as const
  })
  const line = points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ")
  const area = `0,${H} ${line} ${W},${H}`

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={cn("h-8 w-full text-gain", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gradientId})`} />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
