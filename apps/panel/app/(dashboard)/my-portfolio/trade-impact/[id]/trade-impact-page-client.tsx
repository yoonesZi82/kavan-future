"use client"

import { useParams, useRouter } from "next/navigation"
import { TradeImpactModal } from "@/features/my-portfolio/trade-impact/components/trade-impact-modal"

export function TradeImpactPageClient() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const id = typeof params?.id === "string" ? params.id : ""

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
