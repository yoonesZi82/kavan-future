"use client"

import dynamic from "next/dynamic"

const skeleton = (h: string) => (
  <div className={`${h} animate-pulse rounded-xl bg-muted`} />
)

export const LazyTwrChart = dynamic(
  () => import("./twr-chart").then((m) => m.TwrChart),
  { ssr: false, loading: () => skeleton("h-80") }
)

export const LazyValueChart = dynamic(
  () => import("./value-chart").then((m) => m.ValueChart),
  { ssr: false, loading: () => skeleton("h-72") }
)

export const LazyAllocationDonut = dynamic(
  () => import("./allocation-donut").then((m) => m.AllocationDonut),
  { ssr: false, loading: () => skeleton("h-72") }
)

export const LazyAllocationAreaChart = dynamic(
  () =>
    import("./allocation-area-chart").then((m) => m.AllocationAreaChart),
  { ssr: false, loading: () => skeleton("h-72") }
)
