"use client"

import { use } from "react"
import { useRouter } from "next/navigation"
import { TradeImpactModal } from "@/features/my-portfolio/trade-impact/components/trade-impact-modal"

export function TradeImpactPageClient({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()

  return (
    <div className="p-4">
      <TradeImpactModal
        open
        transactionId={id}
        onOpenChange={(open) => {
          if (!open) router.push("/my-portfolio")
        }}
      />
    </div>
  )
}
