"use client"

import { useMemo } from "react"
import {
  ArcElement,
  Chart as ChartJS,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js"
import { Doughnut } from "react-chartjs-2"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import type { AllocationSlice } from "../view-model"

ChartJS.register(ArcElement, Tooltip)

const percentFormat = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 1,
})

export function AssetAllocationCard({
  slices,
}: {
  slices: readonly AllocationSlice[]
}) {
  const data: ChartData<"doughnut"> = useMemo(
    () => ({
      labels: slices.map((slice) => slice.label),
      datasets: [
        {
          data: slices.map((slice) => slice.percent),
          backgroundColor: slices.map((slice) => slice.color),
          borderWidth: 0,
          hoverOffset: 4,
        },
      ],
    }),
    [slices]
  )

  const options: ChartOptions<"doughnut"> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "68%",
      plugins: {
        legend: { display: false },
        tooltip: {
          rtl: true,
          callbacks: {
            label: (ctx) => `${ctx.label}: ${percentFormat.format(ctx.parsed)}٪`,
          },
        },
      },
    }),
    []
  )

  return (
    <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden py-0 ring-inset">
      <CardHeader className="shrink-0 border-b border-border px-4 py-3">
        <CardTitle className="text-sm font-semibold">تخصیص دارایی</CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col justify-center gap-4 px-4 py-4">
        {slices.length === 0 ? (
          <p className="w-full py-6 text-center text-xs text-muted-foreground">
            هنوز دارایی‌ای در سبد نیست
          </p>
        ) : (
          <>
            <div className="mx-auto aspect-square h-[130px] w-[130px] shrink-0">
              <Doughnut data={data} options={options} />
            </div>
            <ul className="flex min-w-0 flex-1 flex-col justify-center gap-2.5">
              {slices.map((slice) => (
                <li
                  key={slice.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden
                    />
                    <span className="truncate font-medium text-foreground/70">
                      {slice.label}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {percentFormat.format(slice.percent)}٪
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  )
}
