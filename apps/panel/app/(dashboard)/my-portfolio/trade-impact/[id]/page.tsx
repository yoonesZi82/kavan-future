import { Suspense } from "react"
import { connection } from "next/server"
import type { Metadata } from "next"
import { TradeImpactPageClient } from "./trade-impact-page-client"

export const metadata: Metadata = {
  title: "اثر معامله",
  description: "تحلیل اثر معامله روی سبد سرمایه‌گذاری",
  robots: { index: false, follow: false },
}

/** Cache Components requires ≥1 sample param for build-time validation. */
export function generateStaticParams() {
  return [{ id: "_" }]
}

const Connection = async () => {
  await connection()
  return null
}

async function DynamicMarker() {
  return (
    <Suspense fallback={null}>
      <Connection />
    </Suspense>
  )
}

export default function TradeImpactPage() {
  return (
    <>
      <DynamicMarker />
      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
      >
        <TradeImpactPageClient />
      </Suspense>
    </>
  )
}
