import { Suspense } from "react"
import { TradeImpactPageClient } from "./trade-impact-page-client"

/** Dynamic [id] makes layout usePathname suspend — allow blocking for this route. */
export const instant = false

type PageProps = {
  params: Promise<{ id: string }>
}

export default function TradeImpactPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
    >
      <TradeImpactPageClient params={params} />
    </Suspense>
  )
}
